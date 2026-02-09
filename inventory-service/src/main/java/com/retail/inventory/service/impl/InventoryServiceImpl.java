package com.retail.inventory.service.impl;

import com.retail.inventory.entity.Inventory;
import com.retail.inventory.repository.InventoryRepository;
import com.retail.inventory.service.InventoryService;
import org.springframework.stereotype.Service;

@Service
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;

    public InventoryServiceImpl(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    @Override
    public Inventory getStockByProductId(Long productId) {
        return inventoryRepository.findByProductId(productId)
                .orElse(new Inventory());
    }

    @Override
    public Inventory updateStock(Long productId, Integer quantity) {
        Inventory inv = inventoryRepository.findByProductId(productId)
                .orElse(new Inventory());
        inv.setProductId(productId);
        inv.setQuantity(quantity);
        return inventoryRepository.save(inv);
    }
    
    @Override
    public Inventory addToStock(Long productId, Integer quantityToAdd) {
        Inventory inv = inventoryRepository.findByProductId(productId)
                .orElse(new Inventory());
        inv.setProductId(productId);
        
        // Add to existing quantity (or set if new)
        Integer currentQuantity = inv.getQuantity() != null ? inv.getQuantity() : 0;
        inv.setQuantity(currentQuantity + quantityToAdd);
        
        return inventoryRepository.save(inv);
    }
    
    @Override
    public boolean isInStock(Long productId, Integer requestedQuantity) {
        Inventory inv = inventoryRepository.findByProductId(productId)
                .orElse(new Inventory());
        
        Integer availableQuantity = inv.getQuantity() != null ? inv.getQuantity() : 0;
        return availableQuantity >= requestedQuantity;
    }
    
    @Override
    public void reduceStock(Long productId, Integer quantity) {
        Inventory inv = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Inventory not found for product: " + productId));
        
        Integer currentQuantity = inv.getQuantity() != null ? inv.getQuantity() : 0;
        
        if (currentQuantity < quantity) {
            throw new RuntimeException("Insufficient stock for product " + productId + 
                ". Available: " + currentQuantity + ", Requested: " + quantity);
        }
        
        inv.setQuantity(currentQuantity - quantity);
        inventoryRepository.save(inv);
    }
}
