package com.example.jtodolistapi.controller;

import com.example.jtodolistapi.dto.ItemRequest;
import com.example.jtodolistapi.dto.TodoRequest;
import com.example.jtodolistapi.model.Item;
import com.example.jtodolistapi.model.Todo;
import com.example.jtodolistapi.service.TodoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/todos")
@CrossOrigin(origins = "http://localhost:5173")  // allow frontend
public class TodoController {

    private final TodoService service;

    public TodoController(TodoService service) { this.service = service; }

    @GetMapping
    public List<Todo> all() { return service.getAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Todo> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<Todo> create(@RequestBody TodoRequest req) {
        Todo created = service.create(req.getTitle());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Todo> updateTitle(@PathVariable Long id, @RequestBody TodoRequest req) {
        return ResponseEntity.ok(service.updateTitle(id, req.getTitle()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/items")
    public ResponseEntity<Item> addItem(@PathVariable Long id, @RequestBody ItemRequest req) {
        Item added = service.addItem(id, req.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(added);
    }

    @PutMapping("/{todoId}/items/{itemId}")
    public ResponseEntity<Item> editItem(@PathVariable Long todoId, @PathVariable Long itemId, @RequestBody ItemRequest req){
        return ResponseEntity.ok(service.updateItemName(todoId, itemId, req.getName()));
    }

    @PatchMapping("/{todoId}/items/{itemId}/toggle")
    public ResponseEntity<Item> toggle(@PathVariable Long todoId, @PathVariable Long itemId){
        return ResponseEntity.ok(service.toggleItem(todoId, itemId));
    }

    @DeleteMapping("/{todoId}/items/{itemId}")
    public ResponseEntity<?> deleteItem(@PathVariable Long todoId, @PathVariable Long itemId){
        service.deleteItem(todoId, itemId);
        return ResponseEntity.noContent().build();
    }
}
