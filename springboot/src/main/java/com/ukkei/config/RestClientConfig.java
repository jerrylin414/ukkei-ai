package com.ukkei.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.ClientHttpRequestFactories;
import org.springframework.boot.web.client.ClientHttpRequestFactorySettings;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration
public class RestClientConfig {

    /** 调 AI：连接 3s、读取 60s，判断慢 */
    @Bean("aiRestClient")
    public RestClient aiRestClient(
            @Value("${ukkei.ai.base-url}") String baseUrl,
            @Value("${ukkei.ai.connect-timeout-seconds}") long connectSeconds,
            @Value("${ukkei.ai.read-timeout-seconds}") long readSeconds) {
        return build(baseUrl, Duration.ofSeconds(connectSeconds), Duration.ofSeconds(readSeconds));
    }

    /** 探活：2s 就够，不能拖住 /api/health */
    @Bean("aiProbeRestClient")
    public RestClient aiProbeRestClient(@Value("${ukkei.ai.base-url}") String baseUrl) {
        return build(baseUrl, Duration.ofSeconds(1), Duration.ofSeconds(2));
    }

    private RestClient build(String baseUrl, Duration connect, Duration read) {
        var settings = ClientHttpRequestFactorySettings.DEFAULTS
                .withConnectTimeout(connect)
                .withReadTimeout(read);
        return RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(ClientHttpRequestFactories.get(settings))
                .build();
    }
}