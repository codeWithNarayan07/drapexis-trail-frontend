import { categories, products, orders } from "@/data/mock";
import type { Product, Category, Order } from "@/types";
const BASE=process.env.NEXT_PUBLIC_API_BASE_URL||"http://localhost:5000/api";
const MOCK=process.env.NEXT_PUBLIC_USE_MOCK_API!=="false";
async function request<T>(path:string,init?:RequestInit):Promise<T>{if(MOCK){await new Promise(r=>setTimeout(r,180));if(path==="/products")return products as T;if(path==="/categories")return categories as T;if(path==="/orders")return orders as T;const slug=path.split("/").pop();if(path.startsWith("/products/"))return (products.find(p=>p.slug===slug)||products[0]) as T;return {} as T;}const res=await fetch(`${BASE}${path}`,{...init,headers:{"Content-Type":"application/json",...init?.headers},credentials:"include"});if(!res.ok)throw new Error(`API error ${res.status}`);return res.json();}
export const api={products:()=>request<Product[]>("/products"),product:(slug:string)=>request<Product>(`/products/${slug}`),categories:()=>request<Category[]>("/categories"),orders:()=>request<Order[]>("/orders"),submit: <T>(path:string,body:unknown)=>request<T>(path,{method:"POST",body:JSON.stringify(body)})};
