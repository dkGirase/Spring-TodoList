package com.example.jtodolistapi.service;

import com.example.jtodolistapi.model.Item;
import com.example.jtodolistapi.model.Todo;

import java.util.List;

public interface TodoService {
    List<Todo> getAll();
    Todo getById(Long id);
    Todo create(String title);
    Todo updateTitle(Long id, String newTitle);
    void delete(Long id);

    Item addItem(Long todoId, String name);
    Item updateItemName(Long todoId, Long itemId, String newName);
    Item toggleItem(Long todoId, Long itemId);
    void deleteItem(Long todoId, Long itemId);
}
