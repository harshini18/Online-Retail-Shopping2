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
}
