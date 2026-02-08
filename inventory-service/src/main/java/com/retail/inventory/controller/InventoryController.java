package com.retail.inventory.controller;

import com.retail.inventory.entity.Inventory;
import com.retail.inventory.service.InventoryService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/{productId}")
    public Inventory getStock(@PathVariable Long productId) {
        return inventoryService.getStockByProductId(productId);
    }

    @PutMapping("/{productId}/stock")
    public Inventory updateStock(@PathVariable Long productId, @RequestParam Integer quantity) {
        return inventoryService.updateStock(productId, quantity);
    }

    @GetMapping("/health")
    public String health() {
        return "Inventory Service is running";
    }
}
