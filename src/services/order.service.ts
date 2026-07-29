import { OrderRepository } from "@/repositories/order.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { Order, OrderItem, OrderStatus, PaymentMethod, Session } from "@/lib/types";

export const OrderService = {
  getOrders(branchId?: number): Order[] {
    return OrderRepository.findAll(branchId);
  },
  getOrder(id: number): Order | undefined {
    return OrderRepository.findById(id);
  },
  getOrdersForCustomer(customerId: number): Order[] {
    return OrderRepository.findByCustomer(customerId);
  },
  createOrder(
    input: {
      branchId: number;
      customerId: number;
      items: OrderItem[];
      paymentMethod: PaymentMethod;
      channel: "pos" | "online";
    },
    actor: Session
  ): Order {
    const total = input.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const order = OrderRepository.create({
      branchId: input.branchId,
      customerId: input.customerId,
      items: input.items,
      status: "Completed",
      total,
      paymentMethod: input.paymentMethod,
      channel: input.channel,
    });

    for (const item of input.items) {
      ProductRepository.adjustStock(item.productId, -item.qty);
    }

    ActivityLogService.log(actor, "created order", "order", order.id);
    return order;
  },
  updateOrderStatus(id: number, status: OrderStatus, actor: Session): Order | undefined {
    // Captured before the mutation below: findById/updateStatus return the same
    // live object reference, so reading previous.status *after* updateStatus would
    // already reflect the new status and this restock-on-return guard would never fire.
    const previousStatus = OrderRepository.findById(id)?.status;
    const order = OrderRepository.updateStatus(id, status);
    if (order && previousStatus && status === "Returned" && previousStatus !== "Returned") {
      for (const item of order.items) {
        ProductRepository.adjustStock(item.productId, item.qty);
      }
    }
    if (order) ActivityLogService.log(actor, `set order status to ${status}`, "order", id);
    return order;
  },
};
