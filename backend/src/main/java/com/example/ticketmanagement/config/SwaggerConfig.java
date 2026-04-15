package com.example.ticketmanagement.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI ticketManagementAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Ticket Management System API")
                        .description("Real-Time Ticket Management System REST API Documentation")
                        .version("v1.0")
                        .contact(new Contact()
                                .name("Ticket Management Team")
                                .email("support@ticketmanagement.com"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("http://www.apache.org/licenses/LICENSE-2.0.html")));
    }
}
