package com.retail.order.service.impl;

import com.retail.order.entity.Order;
import com.retail.order.dto.OrderRequest;
import com.retail.order.repository.OrderRepository;
import com.retail.order.service.OrderService;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final RestTemplate restTemplate;
    private static final String INVENTORY_SERVICE_URL = "http://localhost:8083/api/inventory";

    public OrderServiceImpl(OrderRepository orderRepository, RestTemplate restTemplate) {
        this.orderRepository = orderRepository;
        this.restTemplate = restTemplate;
    }

    @Override
    public Order createOrder(Order order) {
        order.setStatus("CONFIRMED");
        return orderRepository.save(order);
    }
    
    // New method to handle order with inventory reduction
    public Order createOrderWithInventory(OrderRequest orderRequest) {
        // First, validate and reduce inventory for all items
        if (orderRequest.getItems() != null && !orderRequest.getItems().isEmpty()) {
            for (OrderRequest.CartItemDto item : orderRequest.getItems()) {
                try {
                    // Call inventory service to reduce stock
                    String url = INVENTORY_SERVICE_URL + "/" + item.getProductId() + "/reduce?quantity=" + item.getQuantity();
                    restTemplate.postForObject(url, null, Void.class);
                } catch (HttpClientErrorException e) {
                    // If inventory reduction fails, throw exception with clear message
                    throw new RuntimeException("Insufficient stock for product: " + item.getName() + 
                        ". " + e.getResponseBodyAsString());
                } catch (Exception e) {
                    throw new RuntimeException("Failed to reduce inventory for product: " + item.getName() + 
                        ". Error: " + e.getMessage());
                }
            }
        }
        
        // If inventory reduction successful, create the order
        Order order = new Order();
        order.setUserId(orderRequest.getUserId());
        order.setPaymentId(orderRequest.getPaymentId());
        order.setTransactionId(orderRequest.getTransactionId());
        order.setTotalAmount(orderRequest.getTotalAmount());
        order.setShippingAddress(orderRequest.getShippingAddress());
        order.setStatus("CONFIRMED");
        
        return orderRepository.save(order);
    }

    @Override
    public List<Order> getUserOrders(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    @Override
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    @Override
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Override
    public Order updateOrderStatus(Long orderId, String status) {
        Order order = getOrderById(orderId);
        order.setStatus(status);
        return orderRepository.save(order);
    }
}
