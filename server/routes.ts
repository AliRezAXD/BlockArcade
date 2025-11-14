import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { transactions, insertTransactionSchema } from "@shared/schema";
import { desc, eq, count } from "drizzle-orm";

export async function registerRoutes(app: Express): Promise<Server> {
  // Transaction endpoints
  
  // POST /api/transactions - Save a new transaction
  app.post("/api/transactions", async (req, res) => {
    try {
      // Validate request body
      const validatedData = insertTransactionSchema.parse(req.body);
      
      // Check if transaction already exists (deduplicate on signature)
      const existing = await db
        .select()
        .from(transactions)
        .where(eq(transactions.signature, validatedData.signature))
        .limit(1);
      
      if (existing.length > 0) {
        return res.status(200).json({
          success: true,
          message: "Transaction already exists",
          transaction: existing[0]
        });
      }
      
      // Validate JSONB payload size (limit to 1MB)
      if (validatedData.nftMetadata) {
        const metadataSize = JSON.stringify(validatedData.nftMetadata).length;
        if (metadataSize > 1024 * 1024) {
          return res.status(400).json({
            success: false,
            error: "NFT metadata too large (max 1MB)"
          });
        }
      }
      
      // Insert transaction
      const [newTransaction] = await db
        .insert(transactions)
        .values(validatedData)
        .returning();
      
      res.status(201).json({
        success: true,
        transaction: newTransaction
      });
    } catch (error) {
      console.error("Error saving transaction:", error);
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to save transaction"
      });
    }
  });
  
  // GET /api/transactions - Retrieve all transactions with pagination
  app.get("/api/transactions", async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100); // Max 100 per page
      const offset = (page - 1) * limit;
      
      // Get transactions sorted by timestamp (newest first)
      const allTransactions = await db
        .select()
        .from(transactions)
        .orderBy(desc(transactions.timestamp))
        .limit(limit)
        .offset(offset);
      
      // Get total count for pagination
      const [{ total }] = await db
        .select({ total: count() })
        .from(transactions);
      
      res.json({
        success: true,
        transactions: allTransactions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch transactions"
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
