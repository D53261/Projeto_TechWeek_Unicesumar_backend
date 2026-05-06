package com.example.ProjetoWeekTech.repository;

import com.example.ProjetoWeekTech.models.Projetos;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ProjetoRepository extends JpaRepository<Projetos, UUID> {
}
