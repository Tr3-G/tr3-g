package com.tr3g.matcher;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.machinezoo.sourceafis.FingerprintImage;
import com.machinezoo.sourceafis.FingerprintImageOptions;
import com.machinezoo.sourceafis.FingerprintMatcher;
import com.machinezoo.sourceafis.FingerprintTemplate;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.concurrent.Executors;

public final class MatcherServer {
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final int MAX_REQUEST_BYTES = 10 * 1024 * 1024;
    private static final int MAX_SAMPLE_LENGTH = 2_000_000;

    private MatcherServer() {}

    public static void main(String[] args) throws IOException {
        String apiKey = System.getenv("FINGERPRINT_MATCHER_API_KEY");
        if (apiKey == null || apiKey.length() < 32) {
            throw new IllegalStateException("FINGERPRINT_MATCHER_API_KEY must contain at least 32 characters.");
        }
        double threshold = parseThreshold(System.getenv("SOURCEAFIS_MATCH_THRESHOLD"));
        int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "5244"));
        HttpServer server = HttpServer.create(new InetSocketAddress("0.0.0.0", port), 32);
        server.setExecutor(Executors.newFixedThreadPool(Math.max(2, Runtime.getRuntime().availableProcessors())));
        server.createContext("/health", exchange -> {
            if (!"GET".equals(exchange.getRequestMethod())) {
                respond(exchange, 405, error("Method not allowed."));
                return;
            }
            ObjectNode result = JSON.createObjectNode();
            result.put("status", "ready");
            result.put("matcher", "SourceAFIS");
            result.put("threshold", threshold);
            respond(exchange, 200, result);
        });
        server.createContext("/verify", exchange -> verify(exchange, apiKey, threshold));
        server.start();
        System.out.printf("SourceAFIS matcher listening on port %d with threshold %.2f%n", port, threshold);
    }

    private static void verify(HttpExchange exchange, String apiKey, double threshold) throws IOException {
        if (!"POST".equals(exchange.getRequestMethod())) {
            respond(exchange, 405, error("Method not allowed."));
            return;
        }
        if (!hasValidKey(exchange, apiKey)) {
            respond(exchange, 401, error("Unauthorized."));
            return;
        }
        byte[] requestBytes = exchange.getRequestBody().readNBytes(MAX_REQUEST_BYTES + 1);
        if (requestBytes.length > MAX_REQUEST_BYTES) {
            respond(exchange, 413, error("Request too large."));
            return;
        }

        try {
            JsonNode payload = JSON.readTree(requestBytes);
            if (payload == null || !payload.isObject()) {
                respond(exchange, 400, error("Fingerprint request must be a JSON object."));
                return;
            }
            String probeValue = text(payload, "probe");
            JsonNode candidates = payload.path("candidates");
            if (probeValue == null || !candidates.isArray() || candidates.isEmpty() || candidates.size() > 4) {
                respond(exchange, 400, error("One probe and one to four candidate fingerprints are required."));
                return;
            }
            if (probeValue.length() > MAX_SAMPLE_LENGTH) {
                respond(exchange, 400, error("Fingerprint sample exceeds the size limit."));
                return;
            }

            FingerprintImageOptions imageOptions = new FingerprintImageOptions().dpi(500);
            FingerprintTemplate probe = new FingerprintTemplate(new FingerprintImage(decodeBase64Url(probeValue), imageOptions));
            FingerprintMatcher matcher = new FingerprintMatcher(probe);
            double bestScore = Double.NEGATIVE_INFINITY;
            int bestSlot = 0;
            for (JsonNode candidate : candidates) {
                String sample = text(candidate, "sample");
                int slot = candidate.path("fingerSlot").asInt(0);
                if (sample == null || sample.length() > MAX_SAMPLE_LENGTH || slot < 1 || slot > 4) {
                    respond(exchange, 400, error("Candidate fingerprint is invalid."));
                    return;
                }
                FingerprintTemplate template = new FingerprintTemplate(new FingerprintImage(decodeBase64Url(sample), imageOptions));
                double score = matcher.match(template);
                if (score > bestScore) {
                    bestScore = score;
                    bestSlot = slot;
                }
            }

            ObjectNode result = JSON.createObjectNode();
            result.put("matched", bestScore >= threshold);
            result.put("score", bestScore);
            result.put("threshold", threshold);
            result.put("fingerSlot", bestSlot);
            respond(exchange, 200, result);
        } catch (IOException | RuntimeException exception) {
            respond(exchange, 400, error("Fingerprint data was invalid or could not be decoded."));
        }
    }

    private static String text(JsonNode parent, String field) {
        JsonNode value = parent == null ? null : parent.get(field);
        return value != null && value.isTextual() ? value.textValue() : null;
    }

    private static byte[] decodeBase64Url(String value) {
        if (value.isEmpty() || !value.matches("[A-Za-z0-9+/_-]+={0,2}")) {
            throw new IllegalArgumentException("Invalid base64url fingerprint sample.");
        }
        String unpadded = value.replaceAll("=+$", "");
        int suppliedPadding = value.length() - unpadded.length();
        if (value.length() % 4 == 1 || (suppliedPadding > 0 && value.length() % 4 != 0)) {
            throw new IllegalArgumentException("Invalid base64 fingerprint padding.");
        }
        int padding = (4 - unpadded.length() % 4) % 4;
        Base64.Decoder decoder = value.indexOf('+') >= 0 || value.indexOf('/') >= 0
                ? Base64.getDecoder()
                : Base64.getUrlDecoder();
        return decoder.decode(unpadded + "=".repeat(padding));
    }

    private static boolean hasValidKey(HttpExchange exchange, String expected) {
        String supplied = exchange.getRequestHeaders().getFirst("X-Fingerprint-Matcher-Key");
        if (supplied == null) return false;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] expectedHash = digest.digest(expected.getBytes(StandardCharsets.UTF_8));
            byte[] suppliedHash = digest.digest(supplied.getBytes(StandardCharsets.UTF_8));
            return MessageDigest.isEqual(expectedHash, suppliedHash);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable.", exception);
        }
    }

    private static double parseThreshold(String configured) {
        if (configured == null || configured.isBlank()) return 40.0;
        double threshold = Double.parseDouble(configured);
        if (!Double.isFinite(threshold) || threshold <= 0) {
            throw new IllegalArgumentException("SOURCEAFIS_MATCH_THRESHOLD must be a finite number greater than zero.");
        }
        return threshold;
    }

    private static ObjectNode error(String message) {
        ObjectNode result = JSON.createObjectNode();
        result.put("error", message);
        return result;
    }

    private static void respond(HttpExchange exchange, int status, JsonNode body) throws IOException {
        byte[] encoded = JSON.writeValueAsBytes(body);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(status, encoded.length);
        try (var output = exchange.getResponseBody()) {
            output.write(encoded);
        }
    }
}
