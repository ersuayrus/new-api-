"use client"

import React, { useEffect, useState } from "react"

type Product = {
  id: number
  name: string
  price: number
  category: string
}

export default function ProductInfoPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({ name: "", price: "", category: "" })

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("http://localhost:4000/products")
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`)
      const data = await res.json()
      setProducts(data.data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const priceNum = Number(form.price)
    if (!form.name || !form.category || !priceNum || priceNum <= 0) {
      setError("Please provide valid name, category and positive price")
      return
    }

    try {
      const res = await fetch("http://localhost:4000/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, price: priceNum, category: form.category }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to add product")
      // Append new product
      setProducts((p) => [...p, json.data])
      setForm({ name: "", price: "", category: "" })
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>Product Information</h1>

      <section style={{ marginTop: 16 }}>
        <h2>Products</h2>
        {loading && <p>Loading...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}
        {!loading && !error && (
          <ul>
            {products.map((prod) => (
              <li key={prod.id}>
                {prod.name} — ${prod.price} ({prod.category})
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Add Product</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 8 }}>
            <label>
              Name:{" "}
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              Price:{" "}
              <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </label>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>
              Category:{" "}
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </label>
          </div>
          <button type="submit">Add Product</button>
        </form>
      </section>
    </div>
  )
}
