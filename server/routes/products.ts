import { RequestHandler } from "express";

export const listProducts: RequestHandler = (_req, res) => {
  const products = [
    {
      id: "p-1",
      name: "Aurora Headphones",
      price: 129.99,
      image:
        "https://images.pexels.com/photos/373945/pexels-photo-373945.jpeg?auto=compress&cs=tinysrgb&w=800",
    },
    {
      id: "p-2",
      name: "Lumen Smart Lamp",
      price: 89.0,
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-3",
      name: "Pulse Fitness Watch",
      price: 179.5,
      image:
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-4",
      name: "Zephyr Backpack",
      price: 74.0,
      image:
        "https://images.unsplash.com/photo-1514477917009-389c76a86b68?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-5",
      name: "Nimbus Sneakers",
      price: 98.99,
      image:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-6",
      name: "Flux Wireless Charger",
      price: 32.0,
      image:
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-7",
      name: "Echo Bluetooth Speaker",
      price: 59.99,
      image:
        "https://images.pexels.com/photos/63703/speaker-music-sound-63703.jpeg?auto=compress&cs=tinysrgb&w=800",
    },
    {
      id: "p-8",
      name: "Orbit Wireless Earbuds",
      price: 79.0,
      image:
        "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-9",
      name: "Aero Mechanical Keyboard",
      price: 109.5,
      image:
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-10",
      name: "Vega Gaming Mouse",
      price: 49.0,
      image:
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-11",
      name: "Solace Desk Lamp",
      price: 64.0,
      image:
        "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=800&auto=format&fit=crop",
    },
    {
      id: "p-12",
      name: "Nimbus Travel Mug",
      price: 24.0,
      image:
        "https://images.pexels.com/photos/374885/pexels-photo-374885.jpeg?auto=compress&cs=tinysrgb&w=800",
    },
  ];
  res.json({ products });
};
