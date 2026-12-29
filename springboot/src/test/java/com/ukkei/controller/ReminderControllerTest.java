package com.ukkei.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ReminderControllerTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper om;

    private String register() throws Exception {
        String email = "r" + UUID.randomUUID().toString().substring(0, 8) + "@test.local";
        String res = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"Passw0rd!123","displayName":"Kid"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return om.readTree(res).at("/data/token").asText();
    }

    private JsonNode createFamily(String token) throws Exception {
        String res = mvc.perform(post("/api/families")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"屋企"}
                                """))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return om.readTree(res).at("/data");
    }

    @Test
    void create_list_update_delete_reminder() throws Exception {
        String token = register();
        JsonNode family = createFamily(token);
        long familyId = family.get("id").asLong();
        long memberId = family.at("/members/0/id").asLong();

        String createBody = """
                {"familyId":%d,"memberId":%d,"title":"食藥","remindAt":"%s","repeatRule":"DAILY"}
                """.formatted(familyId, memberId, Instant.now().plusSeconds(3600));

        String created = mvc.perform(post("/api/reminders")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(createBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        long reminderId = om.readTree(created).at("/data/id").asLong();

        mvc.perform(get("/api/reminders").param("familyId", String.valueOf(familyId))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].title").value("食藥"));

        mvc.perform(patch("/api/reminders/" + reminderId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"DONE"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("DONE"));

        mvc.perform(delete("/api/reminders/" + reminderId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void other_user_cannot_read_family() throws Exception {
        String owner = register();
        JsonNode family = createFamily(owner);
        long familyId = family.get("id").asLong();

        String stranger = register();
        mvc.perform(get("/api/reminders").param("familyId", String.valueOf(familyId))
                        .header("Authorization", "Bearer " + stranger))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(40300));
    }
}