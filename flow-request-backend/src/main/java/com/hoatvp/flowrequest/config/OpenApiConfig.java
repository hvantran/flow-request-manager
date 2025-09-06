package com.hoatvp.flowrequest.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI flowRequestOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Flow Request Manager API")
                        .description("API for managing flow-based request processing")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("HoaTVP Team")
                                .email("hoatvp@example.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")));
    }
}
