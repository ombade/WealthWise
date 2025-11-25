package com.wealthwise.expense_service.event;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@Slf4j
public class ExpenseEventPublisher {

    @Autowired(required = false)
    private KafkaTemplate<String, ExpenseEvent> kafkaTemplate;

    @Value("${kafka.topics.expense-created:expense-created-topic}")
    private String expenseCreatedTopic;

    @Value("${kafka.topics.expense-updated:expense-updated-topic}")
    private String expenseUpdatedTopic;

    @Value("${kafka.topics.expense-deleted:expense-deleted-topic}")
    private String expenseDeletedTopic;

    public void publishExpenseCreated(ExpenseEvent event) {
        if (kafkaTemplate != null) {
            try {
                log.info("Publishing expense created event: {}", event);
                kafkaTemplate.send(expenseCreatedTopic, event.getExpenseId().toString(), event);
            } catch (Exception e) {
                log.warn("Failed to publish expense created event to Kafka: {}", e.getMessage());
            }
        } else {
            log.debug("Kafka not available, skipping event publication");
        }
    }

    public void publishExpenseUpdated(ExpenseEvent event) {
        if (kafkaTemplate != null) {
            try {
                log.info("Publishing expense updated event: {}", event);
                kafkaTemplate.send(expenseUpdatedTopic, event.getExpenseId().toString(), event);
            } catch (Exception e) {
                log.warn("Failed to publish expense updated event to Kafka: {}", e.getMessage());
            }
        } else {
            log.debug("Kafka not available, skipping event publication");
        }
    }

    public void publishExpenseDeleted(ExpenseEvent event) {
        if (kafkaTemplate != null) {
            try {
                log.info("Publishing expense deleted event: {}", event);
                kafkaTemplate.send(expenseDeletedTopic, event.getExpenseId().toString(), event);
            } catch (Exception e) {
                log.warn("Failed to publish expense deleted event to Kafka: {}", e.getMessage());
            }
        } else {
            log.debug("Kafka not available, skipping event publication");
        }
    }
}
