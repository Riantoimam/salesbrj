import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "/components/ui/card";
import { Button } from "/components/ui/button";
import { Input } from "/components/ui/input";
import { Label } from "/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "/components/ui/select";

interface Product {
  id: string;
  name: string;
  bottlesPerCase: number;
}

interface OrderNote {
  id: string;
  productId: string;
  productName: string;
  cases: number;
  bottles: number;
  totalBottles: number;
  bottlesPerCase: number;
}

export default function DrinkOrderApp() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orderNotes, setOrderNotes] = useState<OrderNote[]>([]);
  
  // Form states
  const [newProductName, setNewProductName] = useState('');
  const [newBottlesPerCase, setNewBottlesPerCase] = useState('12');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [inputType, setInputType] = useState<'bottles' | 'cases'>('bottles');
  const [inputCases, setInputCases] = useState('');
  const [inputBottles, setInputBottles] = useState('');

  // Add new product
  const addProduct = () => {
    if (!newProductName.trim() || !newBottlesPerCase) return;
    
    const product: Product = {
      id: Date.now().toString(),
      name: newProductName.trim(),
      bottlesPerCase: parseInt(newBottlesPerCase)
    };
    
    setProducts(prev => [...prev, product]);
    setNewProductName('');
    setNewBottlesPerCase('12');
  };

  // Convert bottles to cases and remaining bottles
  const convertBottlesToCases = (totalBottles: number, bottlesPerCase: number) => {
    const cases = Math.floor(totalBottles / bottlesPerCase);
    const remainingBottles = totalBottles % bottlesPerCase;
    return { cases, bottles: remainingBottles };
  };

  // Add order note
  const addOrderNote = () => {
    if (!selectedProductId) return;
    
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    let totalBottles = 0;
    
    if (inputType === 'bottles') {
      totalBottles = parseInt(inputBottles) || 0;
    } else {
      const cases = parseInt(inputCases) || 0;
      const bottles = parseInt(inputBottles) || 0;
      totalBottles = (cases * product.bottlesPerCase) + bottles;
    }

    if (totalBottles <= 0) return;

    const { cases, bottles } = convertBottlesToCases(totalBottles, product.bottlesPerCase);

    const orderNote: OrderNote = {
      id: Date.now().toString(),
      productId: product.id,
      productName: product.name,
      cases,
      bottles,
      totalBottles,
      bottlesPerCase: product.bottlesPerCase
    };

    setOrderNotes(prev => [...prev, orderNote]);
    setInputCases('');
    setInputBottles('');
  };

  // Delete order note
  const deleteOrderNote = (noteId: string) => {
    setOrderNotes(prev => prev.filter(note => note.id !== noteId));
  };

  // Clear all orders
  const clearAllOrders = () => {
    setOrderNotes([]);
  };

  // Calculate summary
  const calculateSummary = () => {
    const summary: Record<string, { cases: number; bottles: number; totalBottles: number; bottlesPerCase: number }> = {};
    
    orderNotes.forEach(note => {
      if (!summary[note.productName]) {
        summary[note.productName] = { cases: 0, bottles: 0, totalBottles: 0, bottlesPerCase: note.bottlesPerCase };
      }
      summary[note.productName].totalBottles += note.totalBottles;
    });

    // Convert total bottles to cases and bottles for each product
    Object.keys(summary).forEach(productName => {
      const { cases, bottles } = convertBottlesToCases(
        summary[productName].totalBottles, 
        summary[productName].bottlesPerCase
      );
      summary[productName].cases = cases;
      summary[productName].bottles = bottles;
    });

    return summary;
  };

  const summary = calculateSummary();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground">Aplikasi Rekap Order Minuman</h1>
          <p className="text-muted-foreground mt-2">Kelola produk dan catat orderan dengan mudah</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Product Management */}
          <Card>
            <CardHeader>
              <CardTitle>Kelola Produk</CardTitle>
              <CardDescription>Tambah produk baru dengan jumlah botol per dus</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="productName">Nama Produk</Label>
                <Input
                  id="productName"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  placeholder="Masukkan nama produk..."
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="bottlesPerCase">Jumlah Botol per Dus</Label>
                <Select value={newBottlesPerCase} onValueChange={setNewBottlesPerCase}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12 botol</SelectItem>
                    <SelectItem value="24">24 botol</SelectItem>
                    <SelectItem value="6">6 botol</SelectItem>
                    <SelectItem value="20">20 botol</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={addProduct} className="w-full">
                Tambah Produk
              </Button>

              {products.length > 0 && (
                <div className="space-y-2">
                  <Label>Daftar Produk:</Label>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {products.map(product => (
                      <div key={product.id} className="bg-muted p-2 rounded text-sm">
                        <div className="font-medium">{product.name}</div>
                        <div className="text-muted-foreground">{product.bottlesPerCase} botol per dus</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Input */}
          <Card>
            <CardHeader>
              <CardTitle>Input Order</CardTitle>
              <CardDescription>Catat orderan untuk setiap nota</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Pilih Produk</Label>
                <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih produk..." />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map(product => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({product.bottlesPerCase} btl/dus)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tipe Input</Label>
                <Select value={inputType} onValueChange={(value: 'bottles' | 'cases') => setInputType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bottles">Input Botol</SelectItem>
                    <SelectItem value="cases">Input Dus + Botol</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {inputType === 'bottles' ? (
                <div className="space-y-2">
                  <Label htmlFor="bottles">Jumlah Botol</Label>
                  <Input
                    id="bottles"
                    type="number"
                    min="0"
                    value={inputBottles}
                    onChange={(e) => setInputBottles(e.target.value)}
                    placeholder="0"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cases">Dus</Label>
                    <Input
                      id="cases"
                      type="number"
                      min="0"
                      value={inputCases}
                      onChange={(e) => setInputCases(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="extraBottles">Botol Tambahan</Label>
                    <Input
                      id="extraBottles"
                      type="number"
                      min="0"
                      value={inputBottles}
                      onChange={(e) => setInputBottles(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
              )}

              <Button onClick={addOrderNote} className="w-full" disabled={!selectedProductId}>
                Tambah ke Nota
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Order Notes */}
        {orderNotes.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Daftar Nota Order</CardTitle>
                <CardDescription>Semua nota yang telah diinput</CardDescription>
              </div>
              <Button variant="destructive" onClick={clearAllOrders}>
                Hapus Semua
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {orderNotes.map((note, index) => (
                  <div key={note.id} className="flex items-center justify-between bg-muted p-3 rounded">
                    <div>
                      <div className="font-medium">Nota {index + 1}: {note.productName}</div>
                      <div className="text-sm text-muted-foreground">
                        {note.cases > 0 && `${note.cases} dus`}
                        {note.cases > 0 && note.bottles > 0 && ', '}
                        {note.bottles > 0 && `${note.bottles} botol`}
                        <span className="ml-2 text-xs">({note.totalBottles} total botol)</span>
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteOrderNote(note.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary */}
        {Object.keys(summary).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan Order</CardTitle>
              <CardDescription>Total keseluruhan per produk</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(summary).map(([productName, data]) => (
                  <div key={productName} className="bg-accent p-3 rounded">
                    <div className="font-medium text-accent-foreground">{productName}</div>
                    <div className="text-sm text-muted-foreground">
                      Total: {data.cases > 0 && `${data.cases} dus`}
                      {data.cases > 0 && data.bottles > 0 && ', '}
                      {data.bottles > 0 && `${data.bottles} botol`}
                      <span className="ml-2">({data.totalBottles} total botol)</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}