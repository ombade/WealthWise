package com.wealthwise.documentrag.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class TextChunkingService {

    @Value("${document.chunk.size:1000}")
    private int chunkSize;

    @Value("${document.chunk.overlap:200}")
    private int chunkOverlap;

    /**
     * Split text into overlapping chunks for better context preservation
     */
    public List<String> chunkText(String text) {
        if (text == null || text.isEmpty()) {
            return new ArrayList<>();
        }

        List<String> chunks = new ArrayList<>();
        int textLength = text.length();
        int start = 0;

        while (start < textLength) {
            int end = Math.min(start + chunkSize, textLength);

            // Try to break at sentence boundary if possible
            if (end < textLength) {
                int lastPeriod = text.lastIndexOf('.', end);
                int lastNewline = text.lastIndexOf('\n', end);
                int breakPoint = Math.max(lastPeriod, lastNewline);

                if (breakPoint > start + chunkSize / 2) {
                    end = breakPoint + 1;
                }
            }

            String chunk = text.substring(start, end).trim();
            if (!chunk.isEmpty()) {
                chunks.add(chunk);
            }

            // Move start position with overlap
            start = end - chunkOverlap;
            if (start < 0)
                start = 0;
        }

        log.info("Split text of length {} into {} chunks", textLength, chunks.size());
        return chunks;
    }

    /**
     * Chunk text with custom size and overlap
     */
    public List<String> chunkText(String text, int customChunkSize, int customOverlap) {
        int originalChunkSize = this.chunkSize;
        int originalOverlap = this.chunkOverlap;

        this.chunkSize = customChunkSize;
        this.chunkOverlap = customOverlap;

        List<String> chunks = chunkText(text);

        this.chunkSize = originalChunkSize;
        this.chunkOverlap = originalOverlap;

        return chunks;
    }
}
