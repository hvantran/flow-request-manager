package com.hoatvp.flowrequest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.kafka.annotation.EnableKafka;

@SpringBootApplication
@EnableMongoAuditing
@EnableKafka
public class FlowRequestApplication {

    public static void main(String[] args) {
        SpringApplication.run(FlowRequestApplication.class, args);
    }
}
