package com.wealthwise.financialtools.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wealthwise.financialtools.dto.NewsArticle;
import com.wealthwise.financialtools.dto.NewsSearchResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class WebSearchService {

    @Value("${serpapi.key:}")
    private String serpApiKey;

    @Value("${serpapi.base-url:https://serpapi.com}")
    private String serpApiBaseUrl;

    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public WebSearchService() {
        this.webClient = WebClient.builder().build();
    }

    /**
     * Search for market news using SerpAPI
     */
    @Cacheable(value = "news", key = "#query")
    public NewsSearchResult searchNews(String query, int limit) {
        // If no API key, return mock data
        if (serpApiKey == null || serpApiKey.isEmpty()) {
            log.warn("SerpAPI key not configured, returning mock news data");
            return getMockNewsData(query, limit);
        }

        try {
            String url = String.format("%s/search?q=%s&api_key=%s&num=%d",
                    serpApiBaseUrl, query, serpApiKey, limit);

            String response = webClient.get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return parseNewsResponse(response, query);

        } catch (Exception e) {
            log.error("Error searching news: {}", e.getMessage());
            return getMockNewsData(query, limit);
        }
    }

    /**
     * Parse SerpAPI response
     */
    private NewsSearchResult parseNewsResponse(String jsonResponse, String query) {
        List<NewsArticle> articles = new ArrayList<>();

        try {
            JsonNode root = objectMapper.readTree(jsonResponse);
            JsonNode newsResults = root.get("news_results");

            if (newsResults != null && newsResults.isArray()) {
                for (JsonNode node : newsResults) {
                    NewsArticle article = NewsArticle.builder()
                            .title(node.has("title") ? node.get("title").asText() : "")
                            .url(node.has("link") ? node.get("link").asText() : "")
                            .source(node.has("source") ? node.get("source").asText() : "")
                            .publishedDate(node.has("date") ? node.get("date").asText() : "")
                            .snippet(node.has("snippet") ? node.get("snippet").asText() : "")
                            .build();

                    articles.add(article);
                }
            }
        } catch (Exception e) {
            log.error("Error parsing news response: {}", e.getMessage());
        }

        return NewsSearchResult.builder()
                .query(query)
                .articles(articles)
                .totalResults(articles.size())
                .build();
    }

    /**
     * Get mock news data for testing
     */
    private NewsSearchResult getMockNewsData(String query, int limit) {
        List<NewsArticle> articles = new ArrayList<>();

        for (int i = 0; i < Math.min(limit, 3); i++) {
            articles.add(NewsArticle.builder()
                    .title("Market Update: " + query + " - Article " + (i + 1))
                    .url("https://example.com/news/" + (i + 1))
                    .source("Financial Times")
                    .publishedDate("2024-11-25")
                    .snippet("Latest news and analysis about " + query
                            + ". This is a mock article for testing purposes.")
                    .build());
        }

        return NewsSearchResult.builder()
                .query(query)
                .articles(articles)
                .totalResults(articles.size())
                .build();
    }
}
