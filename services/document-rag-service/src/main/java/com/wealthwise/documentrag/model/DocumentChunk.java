package com.wealthwise.documentrag.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "document_chunks")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentChunk {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "document_id", nullable = false)
    private UUID documentId;

    @Column(name = "chunk_index", nullable = false)
    private Integer chunkIndex;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    // Note: PostgreSQL vector type will be handled via native queries
    // This field stores the embedding ID reference in Supabase
    @Column(name = "embedding_id")
    private String embeddingId;

    @Column(columnDefinition = "jsonb")
    private String metadata;

    @Column(name = "created_at")
    @CreationTimestamp
    private LocalDateTime createdAt;
}
