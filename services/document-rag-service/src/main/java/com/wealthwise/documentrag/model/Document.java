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
@Table(name = "documents")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(nullable = false, length = 500)
    private String filename;

    @Column(name = "file_type", nullable = false, length = 50)
    private String fileType;

    @Column(name = "file_size", nullable = false)
    private Long fileSize;

    @Column(name = "storage_path", nullable = false, length = 1000)
    private String storagePath;

    @Column(name = "is_password_protected")
    private Boolean isPasswordProtected = false;

    @Column(name = "upload_date")
    @CreationTimestamp
    private LocalDateTime uploadDate;

    @Column(nullable = false)
    private Boolean processed = false;

    @Column(name = "preview_text", columnDefinition = "TEXT")
    private String previewText;

    @Column(columnDefinition = "jsonb")
    private String metadata;

    @Column(name = "total_chunks")
    private Integer totalChunks;
}
