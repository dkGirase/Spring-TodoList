package com.example.jtodolistapi.service;

import com.example.jtodolistapi.exception.BadRequestException;
import com.example.jtodolistapi.exception.ResourceNotFoundException;
import com.example.jtodolistapi.model.Item;
import com.example.jtodolistapi.model.Todo;
import com.example.jtodolistapi.repository.TodoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TodoServiceImpl implements TodoService {

    private final TodoRepository repo;

    public TodoServiceImpl(TodoRepository repo) {
        this.repo = repo;
    }

    @Override
    public List<Todo> getAll() {
        return repo.findAll();
    }

    @Override
    public Todo getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Todo not found"));
    }

    @Override
    public Todo create(String title) {
        if (title == null || title.trim().isEmpty()) {
            throw new BadRequestException("Title cannot be empty");
        }
        repo.findByTitleIgnoreCase(title.trim()).ifPresent(t -> {
            throw new BadRequestException("Todo with this title already exists");
        });

        Todo t = Todo.builder().title(title.trim()).build();
        return repo.save(t);
    }

    @Override
    public Todo updateTitle(Long id, String newTitle) {
        if (newTitle == null || newTitle.trim().isEmpty()) {
            throw new BadRequestException("Title cannot be empty");
        }
        repo.findByTitleIgnoreCase(newTitle.trim()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new BadRequestException("Todo with this title already exists");
            }
        });

        Todo t = getById(id);
        t.setTitle(newTitle.trim());
        return repo.save(t);
    }

    @Override
    public void delete(Long id) {
        Todo t = getById(id);
        repo.delete(t);
    }

    @Override
    public Item addItem(Long todoId, String name) {
        if (name == null || name.trim().isEmpty())
            throw new BadRequestException("Item name cannot be empty");

        Todo t = getById(todoId);

        boolean exists = t.getItems().stream()
                .anyMatch(i -> i.getName().equalsIgnoreCase(name.trim()));
        if (exists) throw new BadRequestException("Item with this name already exists");

        Item item = Item.builder().name(name.trim()).checked(false).todo(t).build();
        t.getItems().add(item);

        // Explicitly save the item so ift has an ID
        return repo.save(t).getItems().stream()
                .filter(i -> i.getName().equals(name.trim()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Item not saved properly"));
    }


    @Override
    public Item updateItemName(Long todoId, Long itemId, String newName) {
        if (newName == null || newName.trim().isEmpty())
            throw new BadRequestException("Item name cannot be empty");

        Todo t = getById(todoId);

        boolean exists = t.getItems().stream()
                .anyMatch(i -> !i.getId().equals(itemId) && i.getName().equalsIgnoreCase(newName.trim()));
        if (exists) throw new BadRequestException("Another item with this name exists");

        Item item = t.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));

        item.setName(newName.trim());
        repo.save(t);
        return item;
    }

    @Override
    public Item toggleItem(Long todoId, Long itemId) {
        Todo t = getById(todoId);
        Item item = t.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        item.setChecked(!item.isChecked());
        repo.save(t);
        return item;
    }

    @Override
    public void deleteItem(Long todoId, Long itemId) {
        Todo t = getById(todoId);
        boolean removed = t.getItems().removeIf(i -> i.getId().equals(itemId));
        if (!removed) throw new ResourceNotFoundException("Item not found");
        repo.save(t);
    }
}
