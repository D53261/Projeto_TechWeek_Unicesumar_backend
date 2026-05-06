package com.example.ProjetoWeekTech.repository;

import com.example.ProjetoWeekTech.models.Participantes;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ParticipantesRepository extends JpaRepository<Participantes, UUID> {
}
