import { OrderRepository } from "@/repositories/order.repository";
import { ProductRepository } from "@/repositories/product.repository";
import { ActivityLogService } from "@/services/activity-log.service";
import type { Order, OrderItem, OrderStatus, PaymentMethod, Session } from "@/lib/types";

export const OrderService = {
  getOrders(branchId?: number): Promise<Order[]> {
    return OrderRepository.findAll(branchId);
  },
  getOrder(id: number): Promise<Order | undefined> {
    return OrderRepository.findById(id);
  },
  getOrdersForCustomer(customerId: number): Promise<Order[]> {
    return OrderRepository.findByCustomer(customerId);
  },
  async createOrder(
    input: {
      branchId: number;
      customerId: number;
      items: OrderItem[];
      paymentMethod: PaymentMethod;
      channel: "pos" | "online";
    },
    actor: Session
  ): Promise<Order> {
    const total = input.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const order = await OrderRepository.create({
      branchId: input.branchId,
      customerId: input.customerId,
      items: input.items,
      status: "Completed",
      total,
      paymentMethod: input.paymentMethod,
      channel: input.channel,
    });

    for (const item of input.items) {
      await ProductRepository.adjustStock(item.productId, -item.qty);
    }

    await ActivityLogService.log(actor, "created order", "order", order.id);
    return order;
  },
  async updateOrderStatus(id: number, status: OrderStatus, actor: Session): Promise<Order | undefined> {
    // Captured before the mutation below: findById/updateStatus would otherwise
    // both reflect the new status, and this restock-on-return guard would never fire.
    const previousStatus = (await OrderRepository.findById(id))?.status;
    const order = await OrderRepository.updateStatus(id, status);
    if (order && previousStatus && status === "Returned" && previousStatus !== "Returned") {
      for (const item of order.items) {
        await ProductRepository.adjustStock(item.productId, item.qty);
      }
    }
    if (order) await ActivityLogService.log(actor, `set order status to ${status}`, "order", id);
    return order;
  },
};
