package com.retail.inventory.service;

import com.retail.inventory.entity.Inventory;

public interface InventoryService {
    Inventory getStockByProductId(Long productId);

    Inventory updateStock(Long productId, Integer quantity);
    
    Inventory addToStock(Long productId, Integer quantityToAdd);
    
    boolean isInStock(Long productId, Integer requestedQuantity);
    
    void reduceStock(Long productId, Integer quantity);
}
