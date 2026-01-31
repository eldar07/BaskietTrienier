import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertGroupSchema, insertPlayerSchema, insertTrainingSchema, 
  insertAttendanceSchema, insertPaymentSchema, insertPlayerMetricsSchema,
  insertPlayerGoalsSchema, insertBenchmarkValuesSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Groups
  app.get("/api/groups", async (req, res) => {
    const groups = await storage.getGroups();
    res.json(groups);
  });

  app.get("/api/groups/:id", async (req, res) => {
    const group = await storage.getGroup(req.params.id);
    if (!group) return res.status(404).json({ message: "Group not found" });
    res.json(group);
  });

  app.post("/api/groups", async (req, res) => {
    try {
      const data = insertGroupSchema.parse(req.body);
      const group = await storage.createGroup(data);
      res.json(group);
    } catch (error) {
      res.status(400).json({ message: "Invalid group data" });
    }
  });

  app.put("/api/groups/:id", async (req, res) => {
    try {
      const data = insertGroupSchema.partial().parse(req.body);
      const group = await storage.updateGroup(req.params.id, data);
      if (!group) return res.status(404).json({ message: "Group not found" });
      res.json(group);
    } catch (error) {
      res.status(400).json({ message: "Invalid group data" });
    }
  });

  app.delete("/api/groups/:id", async (req, res) => {
    const deleted = await storage.deleteGroup(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Group not found" });
    res.json({ success: true });
  });

  // Players
  app.get("/api/players", async (req, res) => {
    const { groupId } = req.query;
    let players;
    if (groupId) {
      players = await storage.getPlayersByGroup(groupId as string);
    } else {
      players = await storage.getPlayers();
    }
    res.json(players);
  });

  app.get("/api/players/:id", async (req, res) => {
    const player = await storage.getPlayer(req.params.id);
    if (!player) return res.status(404).json({ message: "Player not found" });
    res.json(player);
  });

  app.post("/api/players", async (req, res) => {
    try {
      const data = insertPlayerSchema.parse(req.body);
      const player = await storage.createPlayer(data);
      res.json(player);
    } catch (error) {
      res.status(400).json({ message: "Invalid player data" });
    }
  });

  app.put("/api/players/:id", async (req, res) => {
    try {
      const data = insertPlayerSchema.partial().parse(req.body);
      const player = await storage.updatePlayer(req.params.id, data);
      if (!player) return res.status(404).json({ message: "Player not found" });
      res.json(player);
    } catch (error) {
      res.status(400).json({ message: "Invalid player data" });
    }
  });

  app.delete("/api/players/:id", async (req, res) => {
    const deleted = await storage.deletePlayer(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Player not found" });
    res.json({ success: true });
  });

  // Trainings
  app.get("/api/trainings", async (req, res) => {
    const { groupId, date } = req.query;
    let trainings;
    if (groupId) {
      trainings = await storage.getTrainingsByGroup(groupId as string);
    } else if (date) {
      trainings = await storage.getTrainingsByDate(date as string);
    } else {
      trainings = await storage.getTrainings();
    }
    res.json(trainings);
  });

  app.post("/api/trainings", async (req, res) => {
    try {
      const data = insertTrainingSchema.parse(req.body);
      const training = await storage.createTraining(data);
      res.json(training);
    } catch (error) {
      res.status(400).json({ message: "Invalid training data" });
    }
  });

  app.put("/api/trainings/:id", async (req, res) => {
    try {
      const data = insertTrainingSchema.partial().parse(req.body);
      const training = await storage.updateTraining(req.params.id, data);
      if (!training) return res.status(404).json({ message: "Training not found" });
      res.json(training);
    } catch (error) {
      res.status(400).json({ message: "Invalid training data" });
    }
  });

  app.delete("/api/trainings/:id", async (req, res) => {
    const deleted = await storage.deleteTraining(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Training not found" });
    res.json({ success: true });
  });

  // Attendance
  app.get("/api/attendance", async (req, res) => {
    const { trainingId, playerId } = req.query;
    let attendance;
    if (trainingId) {
      attendance = await storage.getAttendanceByTraining(trainingId as string);
    } else if (playerId) {
      attendance = await storage.getAttendanceByPlayer(playerId as string);
    } else {
      res.status(400).json({ message: "trainingId or playerId required" });
      return;
    }
    res.json(attendance);
  });

  app.post("/api/attendance", async (req, res) => {
    try {
      const data = insertAttendanceSchema.parse(req.body);
      const attendance = await storage.createAttendance(data);
      res.json(attendance);
    } catch (error) {
      res.status(400).json({ message: "Invalid attendance data" });
    }
  });

  app.put("/api/attendance/:id", async (req, res) => {
    try {
      const data = insertAttendanceSchema.partial().parse(req.body);
      const attendance = await storage.updateAttendance(req.params.id, data);
      if (!attendance) return res.status(404).json({ message: "Attendance not found" });
      res.json(attendance);
    } catch (error) {
      res.status(400).json({ message: "Invalid attendance data" });
    }
  });

  // Payments
  app.get("/api/payments", async (req, res) => {
    const { playerId } = req.query;
    let payments;
    if (playerId) {
      payments = await storage.getPaymentsByPlayer(playerId as string);
    } else {
      payments = await storage.getPayments();
    }
    res.json(payments);
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const data = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(data);
      res.json(payment);
    } catch (error) {
      res.status(400).json({ message: "Invalid payment data" });
    }
  });

  app.put("/api/payments/:id", async (req, res) => {
    try {
      const data = insertPaymentSchema.partial().parse(req.body);
      const payment = await storage.updatePayment(req.params.id, data);
      if (!payment) return res.status(404).json({ message: "Payment not found" });
      res.json(payment);
    } catch (error) {
      res.status(400).json({ message: "Invalid payment data" });
    }
  });

  app.delete("/api/payments/:id", async (req, res) => {
    const deleted = await storage.deletePayment(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Payment not found" });
    res.json({ success: true });
  });

  // Stats endpoint for dashboard
  app.get("/api/stats", async (req, res) => {
    const players = await storage.getPlayers();
    const groups = await storage.getGroups();
    const payments = await storage.getPayments();
    const trainings = await storage.getTrainings();

    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + 1);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const thisWeekTrainings = trainings.filter(t => {
      const trainingDate = new Date(t.date);
      return trainingDate >= weekStart && trainingDate <= weekEnd;
    });

    const unpaidPayments = payments.filter(p => p.status === "pending" || p.status === "overdue");

    res.json({
      totalPlayers: players.length,
      activeGroups: groups.length,
      thisWeekTrainings: thisWeekTrainings.length,
      unpaidCount: unpaidPayments.length,
    });
  });

  // Player Metrics
  app.get("/api/players/:playerId/metrics", async (req, res) => {
    const metrics = await storage.getPlayerMetrics(req.params.playerId);
    res.json(metrics);
  });

  app.get("/api/players/:playerId/metrics/latest", async (req, res) => {
    const metrics = await storage.getLatestPlayerMetrics(req.params.playerId);
    if (!metrics) return res.status(404).json({ message: "No metrics found" });
    res.json(metrics);
  });

  app.post("/api/players/:playerId/metrics", async (req, res) => {
    try {
      const data = insertPlayerMetricsSchema.parse({
        ...req.body,
        playerId: req.params.playerId
      });
      const metrics = await storage.createPlayerMetrics(data);
      res.json(metrics);
    } catch (error) {
      res.status(400).json({ message: "Invalid metrics data" });
    }
  });

  app.put("/api/metrics/:id", async (req, res) => {
    try {
      const data = insertPlayerMetricsSchema.partial().parse(req.body);
      const metrics = await storage.updatePlayerMetrics(req.params.id, data);
      if (!metrics) return res.status(404).json({ message: "Metrics not found" });
      res.json(metrics);
    } catch (error) {
      res.status(400).json({ message: "Invalid metrics data" });
    }
  });

  app.delete("/api/metrics/:id", async (req, res) => {
    const deleted = await storage.deletePlayerMetrics(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Metrics not found" });
    res.json({ success: true });
  });

  // Player Goals
  app.get("/api/players/:playerId/goals", async (req, res) => {
    const goals = await storage.getPlayerGoals(req.params.playerId);
    res.json(goals);
  });

  app.get("/api/players/:playerId/goals/active", async (req, res) => {
    const goals = await storage.getActivePlayerGoals(req.params.playerId);
    res.json(goals);
  });

  app.post("/api/players/:playerId/goals", async (req, res) => {
    try {
      const data = insertPlayerGoalsSchema.parse({
        ...req.body,
        playerId: req.params.playerId
      });
      const goal = await storage.createPlayerGoal(data);
      res.json(goal);
    } catch (error) {
      res.status(400).json({ message: "Invalid goal data" });
    }
  });

  app.put("/api/goals/:id", async (req, res) => {
    try {
      const data = insertPlayerGoalsSchema.partial().parse(req.body);
      const goal = await storage.updatePlayerGoal(req.params.id, data);
      if (!goal) return res.status(404).json({ message: "Goal not found" });
      res.json(goal);
    } catch (error) {
      res.status(400).json({ message: "Invalid goal data" });
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    const deleted = await storage.deletePlayerGoal(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Goal not found" });
    res.json({ success: true });
  });

  // Benchmark Values
  app.get("/api/benchmarks", async (req, res) => {
    const { position, age } = req.query;
    
    if (position && age) {
      const benchmarks = await storage.getBenchmarkValuesByAge(Number(age), position as string);
      res.json(benchmarks);
    } else if (position) {
      const benchmarks = await storage.getBenchmarkValuesByPosition(position as string);
      res.json(benchmarks);
    } else {
      const benchmarks = await storage.getBenchmarkValues();
      res.json(benchmarks);
    }
  });

  app.post("/api/benchmarks", async (req, res) => {
    try {
      const data = insertBenchmarkValuesSchema.parse(req.body);
      const benchmark = await storage.createBenchmarkValue(data);
      res.json(benchmark);
    } catch (error) {
      res.status(400).json({ message: "Invalid benchmark data" });
    }
  });

  app.put("/api/benchmarks/:id", async (req, res) => {
    try {
      const data = insertBenchmarkValuesSchema.partial().parse(req.body);
      const benchmark = await storage.updateBenchmarkValue(req.params.id, data);
      if (!benchmark) return res.status(404).json({ message: "Benchmark not found" });
      res.json(benchmark);
    } catch (error) {
      res.status(400).json({ message: "Invalid benchmark data" });
    }
  });

  app.delete("/api/benchmarks/:id", async (req, res) => {
    const deleted = await storage.deleteBenchmarkValue(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Benchmark not found" });
    res.json({ success: true });
  });

  const httpServer = createServer(app);
  return httpServer;
}
