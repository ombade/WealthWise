package com.wealthwise.documentrag;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class DocumentRagServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(DocumentRagServiceApplication.class, args);
    }
}
