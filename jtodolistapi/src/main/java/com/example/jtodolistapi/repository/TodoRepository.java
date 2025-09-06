package com.example.jtodolistapi.repository;

import com.example.jtodolistapi.model.Todo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TodoRepository extends JpaRepository<Todo, Long> {
    Optional<Todo> findByTitleIgnoreCase(String title);
}
