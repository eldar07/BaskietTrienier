import { 
  type Group, type InsertGroup,
  type Player, type InsertPlayer,
  type Training, type InsertTraining,
  type Attendance, type InsertAttendance,
  type Payment, type InsertPayment,
  type PlayerMetrics, type InsertPlayerMetrics,
  type PlayerGoals, type InsertPlayerGoals,
  type BenchmarkValues, type InsertBenchmarkValues
} from "@shared/schema";
import { randomUUID } from "crypto";

// Импортируем базу данных и таблицы для реализации DBStorage
import { db } from "./db";
import {
  groups,
  players,
  trainings,
  attendance,
  payments,
  playerMetrics,
  playerGoals,
  benchmarkValues,
} from "@shared/schema";
import { eq, and } from "drizzle-orm";


export interface IStorage {
  // Groups
  getGroups(): Promise<Group[]>;
  getGroup(id: string): Promise<Group | undefined>;
  createGroup(group: InsertGroup): Promise<Group>;
  updateGroup(id: string, group: Partial<InsertGroup>): Promise<Group | undefined>;
  deleteGroup(id: string): Promise<boolean>;

  // Players
  getPlayers(): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
  getPlayersByGroup(groupId: string): Promise<Player[]>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player | undefined>;
  deletePlayer(id: string): Promise<boolean>;

  // Trainings
  getTrainings(): Promise<Training[]>;
  getTraining(id: string): Promise<Training | undefined>;
  getTrainingsByGroup(groupId: string): Promise<Training[]>;
  getTrainingsByDate(date: string): Promise<Training[]>;
  createTraining(training: InsertTraining): Promise<Training>;
  updateTraining(id: string, training: Partial<InsertTraining>): Promise<Training | undefined>;
  deleteTraining(id: string): Promise<boolean>;

  // Attendance
  getAttendanceByTraining(trainingId: string): Promise<Attendance[]>;
  getAttendanceByPlayer(playerId: string): Promise<Attendance[]>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  updateAttendance(id: string, attendance: Partial<InsertAttendance>): Promise<Attendance | undefined>;

  // Payments
  getPayments(): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentsByPlayer(playerId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  deletePayment(id: string): Promise<boolean>;

  // Player Metrics
  getPlayerMetrics(playerId: string): Promise<PlayerMetrics[]>;
  getLatestPlayerMetrics(playerId: string): Promise<PlayerMetrics | undefined>;
  createPlayerMetrics(metrics: InsertPlayerMetrics): Promise<PlayerMetrics>;
  updatePlayerMetrics(id: string, metrics: Partial<InsertPlayerMetrics>): Promise<PlayerMetrics | undefined>;
  deletePlayerMetrics(id: string): Promise<boolean>;

  // Player Goals
  getPlayerGoals(playerId: string): Promise<PlayerGoals[]>;
  getActivePlayerGoals(playerId: string): Promise<PlayerGoals[]>;
  createPlayerGoal(goal: InsertPlayerGoals): Promise<PlayerGoals>;
  updatePlayerGoal(id: string, goal: Partial<InsertPlayerGoals>): Promise<PlayerGoals | undefined>;
  deletePlayerGoal(id: string): Promise<boolean>;

  // Benchmark Values
  getBenchmarkValues(): Promise<BenchmarkValues[]>;
  getBenchmarkValuesByPosition(position: string): Promise<BenchmarkValues[]>;
  getBenchmarkValuesByAge(age: number, position: string): Promise<BenchmarkValues[]>;
  createBenchmarkValue(value: InsertBenchmarkValues): Promise<BenchmarkValues>;
  updateBenchmarkValue(id: string, value: Partial<InsertBenchmarkValues>): Promise<BenchmarkValues | undefined>;
  deleteBenchmarkValue(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private groups: Map<string, Group> = new Map();
  private players: Map<string, Player> = new Map();
  private trainings: Map<string, Training> = new Map();
  private attendance: Map<string, Attendance> = new Map();
  private payments: Map<string, Payment> = new Map();
  private playerMetrics: Map<string, PlayerMetrics> = new Map();
  private playerGoals: Map<string, PlayerGoals> = new Map();
  private benchmarkValues: Map<string, BenchmarkValues> = new Map();

  constructor() {
    this.initializeTestData();
  }

  private initializeTestData() {
    // Создаем тестовые группы (согласно схеме: id, name, ageRange, schedule, description, createdAt)
    const group1: Group = {
      id: "group-1",
      name: "Юниоры 14-16 лет",
      ageRange: "14-16",
      schedule: JSON.stringify(["понедельник 18:00", "среда 18:00", "пятница 18:00"]),
      description: "Группа для подростков 14-16 лет. Основы техники и тактики.",
      createdAt: new Date("2024-01-15")
    };
    
    const group2: Group = {
      id: "group-2", 
      name: "Продвинутые 16-18 лет",
      ageRange: "16-18",
      schedule: JSON.stringify(["вторник 19:00", "четверг 19:00", "суббота 10:00"]),
      description: "Группа для опытных игроков 16-18 лет. Продвинутая техника и командная игра.",
      createdAt: new Date("2024-01-20")
    };

    this.groups.set(group1.id, group1);
    this.groups.set(group2.id, group2);

    // Создаем тестовых игроков (согласно схеме: id, name, age, phone, email, groupId, position, level, createdAt)
    const players: Player[] = [
      {
        id: "player-1",
        name: "Александр Иванов",
        age: 16,
        phone: "+7 (999) 123-45-67",
        email: "ivanov.alex@example.com",
        groupId: "group-1",
        position: "разыгрывающий",
        level: "начинающий",
        createdAt: new Date("2024-01-16")
      },
      {
        id: "player-2", 
        name: "Максим Петров",
        age: 16,
        phone: "+7 (999) 234-56-78",
        email: "petrov.max@example.com",
        groupId: "group-1",
        position: "атакующий защитник",
        level: "средний",
        createdAt: new Date("2024-01-17")
      },
      {
        id: "player-3",
        name: "Дмитрий Сидоров", 
        age: 17,
        phone: "+7 (999) 345-67-89",
        email: "sidorov.dima@example.com",
        groupId: "group-1",
        position: "легкий форвард",
        level: "средний",
        createdAt: new Date("2024-01-18")
      },
      {
        id: "player-4",
        name: "Артем Козлов",
        age: 18,
        phone: "+7 (999) 456-78-90",
        email: "kozlov.artem@example.com",
        groupId: "group-2",
        position: "тяжелый форвард",
        level: "продвинутый",
        createdAt: new Date("2024-01-19")
      },
      {
        id: "player-5",
        name: "Игорь Морозов",
        age: 18,
        phone: "+7 (999) 567-89-01",
        email: "morozov.igor@example.com",
        groupId: "group-2",
        position: "центровой",
        level: "продвинутый",
        createdAt: new Date("2024-01-20")
      }
    ];

    players.forEach(player => {
      this.players.set(player.id, player);
    });

    // Создаем тестовые тренировки (согласно схеме: id, groupId, date, time, duration, description, createdAt)
    const trainings: Training[] = [
      {
        id: "training-1",
        groupId: "group-1",
        date: "2024-12-16",
        time: "18:00",
        duration: 90,
        description: "Основы дриблинга. Работа над техникой ведения мяча, упражнения на координацию",
        createdAt: new Date("2024-12-16")
      },
      {
        id: "training-2",
        groupId: "group-1", 
        date: "2024-12-18",
        time: "18:00",
        duration: 90,
        description: "Броски с различных позиций. Отработка бросков с игры и штрафных бросков",
        createdAt: new Date("2024-12-18")
      },
      {
        id: "training-3",
        groupId: "group-2",
        date: "2024-12-17",
        time: "19:00",
        duration: 90,
        description: "Командная тактика. Разбор игровых схем, позиционное нападение",
        createdAt: new Date("2024-12-17")
      }
    ];

    trainings.forEach(training => {
      this.trainings.set(training.id, training);
    });

    // Создаем записи посещаемости (согласно схеме: id, playerId, trainingId, present, createdAt)
    const attendanceData: Attendance[] = [
      { id: randomUUID(), trainingId: "training-1", playerId: "player-1", present: true, createdAt: new Date() },
      { id: randomUUID(), trainingId: "training-1", playerId: "player-2", present: true, createdAt: new Date() },
      { id: randomUUID(), trainingId: "training-1", playerId: "player-3", present: false, createdAt: new Date() },
      { id: randomUUID(), trainingId: "training-2", playerId: "player-1", present: true, createdAt: new Date() },
      { id: randomUUID(), trainingId: "training-2", playerId: "player-2", present: true, createdAt: new Date() },
      { id: randomUUID(), trainingId: "training-2", playerId: "player-3", present: false, createdAt: new Date() },
      { id: randomUUID(), trainingId: "training-3", playerId: "player-4", present: true, createdAt: new Date() },
      { id: randomUUID(), trainingId: "training-3", playerId: "player-5", present: true, createdAt: new Date() }
    ];

    attendanceData.forEach(attendance => {
      this.attendance.set(attendance.id, attendance);
    });

    // Создаем тестовые платежи (согласно схеме: id, playerId, amount, subscriptionType, dueDate, paidDate, status, createdAt)
    const payments: Payment[] = [
      {
        id: randomUUID(),
        playerId: "player-1",
        amount: 4000,
        subscriptionType: "месячная",
        dueDate: "2024-12-01",
        paidDate: "2024-12-01",
        status: "paid",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-2", 
        amount: 4000,
        subscriptionType: "месячная",
        dueDate: "2024-12-01",
        paidDate: "2024-12-03",
        status: "paid",
        createdAt: new Date("2024-12-03")
      },
      {
        id: randomUUID(),
        playerId: "player-3",
        amount: 4000,
        subscriptionType: "месячная",
        dueDate: "2024-12-01", 
        paidDate: "2024-12-05",
        status: "paid",
        createdAt: new Date("2024-12-05")
      },
      {
        id: randomUUID(),
        playerId: "player-4",
        amount: 5000,
        subscriptionType: "месячная",
        dueDate: "2024-12-01",
        paidDate: "2024-12-02",
        status: "paid",
        createdAt: new Date("2024-12-02")
      },
      {
        id: randomUUID(),
        playerId: "player-5",
        amount: 5000,
        subscriptionType: "месячная",
        dueDate: "2024-12-01",
        paidDate: null,
        status: "pending",
        createdAt: new Date("2024-12-04")
      }
    ];

    payments.forEach(payment => {
      this.payments.set(payment.id, payment);
    });

    // Создаем метрики для игроков (согласно схеме: id, playerId, height, weight, bmi, strength, speed, shootingAccuracy, jumpHeight, recordDate, notes, createdAt)
    const metricsData: PlayerMetrics[] = [
      {
        id: randomUUID(),
        playerId: "player-1",
        height: 172,
        weight: 62,
        bmi: 21.0,
        strength: 7,
        speed: 4.2,
        shootingAccuracy: 72,
        jumpHeight: 45,
        recordDate: "2024-12-01",
        notes: "Хорошая техника, работать над силой",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-2",
        height: 178,
        weight: 68,
        bmi: 21.5,
        strength: 8,
        speed: 4.0,
        shootingAccuracy: 82,
        jumpHeight: 52,
        recordDate: "2024-12-01",
        notes: "Отличный бросок, развивать скорость",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-3",
        height: 183,
        weight: 75,
        bmi: 22.4,
        strength: 8,
        speed: 4.3,
        shootingAccuracy: 75,
        jumpHeight: 48,
        recordDate: "2024-12-01",
        notes: "Универсальный игрок, стабильные показатели",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-4",
        height: 188,
        weight: 82,
        bmi: 23.2,
        strength: 9,
        speed: 4.8,
        shootingAccuracy: 68,
        jumpHeight: 55,
        recordDate: "2024-12-01",
        notes: "Физически сильный, работать над скоростью",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-5", 
        height: 196,
        weight: 88,
        bmi: 22.9,
        strength: 9,
        speed: 5.2,
        shootingAccuracy: 65,
        jumpHeight: 60,
        recordDate: "2024-12-01",
        notes: "Высокий игрок, отличная игра под кольцом",
        createdAt: new Date("2024-12-01")
      },
      
      // Исторические данные за предыдущие месяцы
      // Игрок 1 - Александр Иванов (показывает хороший прогресс)
      {
        id: randomUUID(),
        playerId: "player-1",
        height: 170,
        weight: 60,
        bmi: 20.8,
        strength: 5,
        speed: 4.8,
        shootingAccuracy: 58,
        jumpHeight: 38,
        recordDate: "2024-06-01",
        notes: "Начальные показатели в начале сезона",
        createdAt: new Date("2024-06-01")
      },
      {
        id: randomUUID(),
        playerId: "player-1",
        height: 171,
        weight: 61,
        bmi: 20.9,
        strength: 6,
        speed: 4.5,
        shootingAccuracy: 65,
        jumpHeight: 42,
        recordDate: "2024-08-01",
        notes: "Заметное улучшение после летних тренировок",
        createdAt: new Date("2024-08-01")
      },
      {
        id: randomUUID(),
        playerId: "player-1",
        height: 171,
        weight: 61,
        bmi: 20.9,
        strength: 6,
        speed: 4.3,
        shootingAccuracy: 68,
        jumpHeight: 43,
        recordDate: "2024-10-01",
        notes: "Стабильный рост показателей",
        createdAt: new Date("2024-10-01")
      },

      // Игрок 2 - Дмитрий Петров (стабильно высокие показатели)
      {
        id: randomUUID(),
        playerId: "player-2",
        height: 177,
        weight: 66,
        bmi: 21.1,
        strength: 7,
        speed: 4.3,
        shootingAccuracy: 78,
        jumpHeight: 48,
        recordDate: "2024-06-01",
        notes: "Хорошие базовые показатели",
        createdAt: new Date("2024-06-01")
      },
      {
        id: randomUUID(),
        playerId: "player-2",
        height: 178,
        weight: 67,
        bmi: 21.2,
        strength: 7,
        speed: 4.1,
        shootingAccuracy: 80,
        jumpHeight: 50,
        recordDate: "2024-08-01",
        notes: "Постепенное улучшение техники",
        createdAt: new Date("2024-08-01")
      },
      {
        id: randomUUID(),
        playerId: "player-2",
        height: 178,
        weight: 68,
        bmi: 21.5,
        strength: 8,
        speed: 4.0,
        shootingAccuracy: 81,
        jumpHeight: 51,
        recordDate: "2024-10-01",
        notes: "Отличная форма, лидер команды",
        createdAt: new Date("2024-10-01")
      },

      // Игрок 3 - Михаил Сидоров (стабильные показатели)
      {
        id: randomUUID(),
        playerId: "player-3",
        height: 182,
        weight: 73,
        bmi: 22.0,
        strength: 7,
        speed: 4.5,
        shootingAccuracy: 70,
        jumpHeight: 45,
        recordDate: "2024-06-01",
        notes: "Универсальный игрок с потенциалом",
        createdAt: new Date("2024-06-01")
      },
      {
        id: randomUUID(),
        playerId: "player-3",
        height: 183,
        weight: 74,
        bmi: 22.1,
        strength: 7,
        speed: 4.4,
        shootingAccuracy: 72,
        jumpHeight: 46,
        recordDate: "2024-08-01",
        notes: "Стабильное развитие",
        createdAt: new Date("2024-08-01")
      },
      {
        id: randomUUID(),
        playerId: "player-3",
        height: 183,
        weight: 75,
        bmi: 22.4,
        strength: 8,
        speed: 4.3,
        shootingAccuracy: 74,
        jumpHeight: 47,
        recordDate: "2024-10-01",
        notes: "Хорошая динамика во всех аспектах",
        createdAt: new Date("2024-10-01")
      },

      // Игрок 4 - Артем Козлов (работа над скоростью)
      {
        id: randomUUID(),
        playerId: "player-4",
        height: 187,
        weight: 80,
        bmi: 22.9,
        strength: 8,
        speed: 5.2,
        shootingAccuracy: 62,
        jumpHeight: 52,
        recordDate: "2024-06-01",
        notes: "Сильный игрок, но медленный",
        createdAt: new Date("2024-06-01")
      },
      {
        id: randomUUID(),
        playerId: "player-4",
        height: 188,
        weight: 81,
        bmi: 22.9,
        strength: 9,
        speed: 5.0,
        shootingAccuracy: 65,
        jumpHeight: 53,
        recordDate: "2024-08-01",
        notes: "Работаем над скоростью и техникой",
        createdAt: new Date("2024-08-01")
      },
      {
        id: randomUUID(),
        playerId: "player-4",
        height: 188,
        weight: 82,
        bmi: 23.2,
        strength: 9,
        speed: 4.9,
        shootingAccuracy: 67,
        jumpHeight: 54,
        recordDate: "2024-10-01",
        notes: "Улучшение скорости, но еще есть над чем работать",
        createdAt: new Date("2024-10-01")
      },

      // Игрок 5 - Игорь Морозов (высокий центровой)
      {
        id: randomUUID(),
        playerId: "player-5",
        height: 195,
        weight: 85,
        bmi: 22.3,
        strength: 8,
        speed: 5.8,
        shootingAccuracy: 58,
        jumpHeight: 55,
        recordDate: "2024-06-01",
        notes: "Высокий игрок, развиваем игру под кольцом",
        createdAt: new Date("2024-06-01")
      },
      {
        id: randomUUID(),
        playerId: "player-5",
        height: 196,
        weight: 87,
        bmi: 22.7,
        strength: 8,
        speed: 5.5,
        shootingAccuracy: 61,
        jumpHeight: 58,
        recordDate: "2024-08-01",
        notes: "Хорошая работа в защите",
        createdAt: new Date("2024-08-01")
      },
      {
        id: randomUUID(),
        playerId: "player-5",
        height: 196,
        weight: 88,
        bmi: 22.9,
        strength: 9,
        speed: 5.3,
        shootingAccuracy: 63,
        jumpHeight: 59,
        recordDate: "2024-10-01",
        notes: "Стабильное улучшение всех показателей",
        createdAt: new Date("2024-10-01")
      }
    ];

    metricsData.forEach(metrics => {
      this.playerMetrics.set(metrics.id, metrics);
    });

    // Создаем цели для игроков (согласно схеме: id, playerId, metricType, targetValue, currentValue, targetDate, description, status, createdAt)
    const goals: PlayerGoals[] = [
      {
        id: randomUUID(),
        playerId: "player-1",
        metricType: "shootingAccuracy",
        targetValue: 80,
        currentValue: 72,
        targetDate: "2024-06-01",
        description: "Повысить точность бросков с 72% до 80%",
        status: "active",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-1", 
        metricType: "strength",
        targetValue: 8,
        currentValue: 7,
        targetDate: "2024-07-01",
        description: "Увеличить показатель силы с 7 до 8 баллов",
        status: "active",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-2",
        metricType: "speed",
        targetValue: 3.8,
        currentValue: 4.0,
        targetDate: "2024-05-15",
        description: "Улучшить время бега на 20м с 4.0 до 3.8 сек",
        status: "active",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-3",
        metricType: "jumpHeight",
        targetValue: 55,
        currentValue: 48,
        targetDate: "2024-06-30",
        description: "Увеличить высоту прыжка с 48 до 55 см",
        status: "active",
        createdAt: new Date("2024-12-01")
      },
      {
        id: randomUUID(),
        playerId: "player-4",
        metricType: "speed",
        targetValue: 4.5,
        currentValue: 4.8, 
        targetDate: "2024-08-01",
        description: "Улучшить время бега на 20м с 4.8 до 4.5 сек",
        status: "active",
        createdAt: new Date("2024-12-01")
      },
      
      // Исторические цели - выполненные
      {
        id: randomUUID(),
        playerId: "player-1",
        metricType: "speed",
        targetValue: 4.3,
        currentValue: 4.8,
        targetDate: "2024-09-01",
        description: "Улучшить время бега с 4.8 до 4.3 сек",
        status: "completed",
        createdAt: new Date("2024-06-15")
      },
      {
        id: randomUUID(),
        playerId: "player-2",
        metricType: "jumpHeight",
        targetValue: 50,
        currentValue: 48,
        targetDate: "2024-10-01",
        description: "Увеличить высоту прыжка до 50 см",
        status: "completed",
        createdAt: new Date("2024-07-10")
      },
      {
        id: randomUUID(),
        playerId: "player-3",
        metricType: "shootingAccuracy",
        targetValue: 75,
        currentValue: 70,
        targetDate: "2024-09-15",
        description: "Повысить точность бросков до 75%",
        status: "completed",
        createdAt: new Date("2024-06-20")
      },
      
      // Исторические цели - отмененные
      {
        id: randomUUID(),
        playerId: "player-4",
        metricType: "weight",
        targetValue: 85,
        currentValue: 82,
        targetDate: "2024-08-15",
        description: "Набрать вес до 85 кг",
        status: "cancelled",
        createdAt: new Date("2024-06-01")
      },
      {
        id: randomUUID(),
        playerId: "player-5",
        metricType: "speed",
        targetValue: 5.0,
        currentValue: 5.8,
        targetDate: "2024-10-01",
        description: "Улучшить скорость до 5.0 сек",
        status: "cancelled",
        createdAt: new Date("2024-07-01")
      },
      
      // Дополнительные активные цели
      {
        id: randomUUID(),
        playerId: "player-2",
        metricType: "strength",
        targetValue: 9,
        currentValue: 8,
        targetDate: "2025-02-01",
        description: "Увеличить силовые показатели до 9 баллов",
        status: "active",
        createdAt: new Date("2024-11-01")
      },
      {
        id: randomUUID(),
        playerId: "player-3",
        metricType: "weight",
        targetValue: 78,
        currentValue: 75,
        targetDate: "2025-03-01",
        description: "Набрать мышечную массу до 78 кг",
        status: "active",
        createdAt: new Date("2024-11-15")
      },
      {
        id: randomUUID(),
        playerId: "player-5",
        metricType: "shootingAccuracy",
        targetValue: 70,
        currentValue: 63,
        targetDate: "2025-04-01",
        description: "Улучшить точность бросков до 70%",
        status: "active",
        createdAt: new Date("2024-11-20")
      }
    ];

    goals.forEach(goal => {
      this.playerGoals.set(goal.id, goal);
    });

    // Создаем эталонные значения для сравнения (согласно схеме: id, ageMin, ageMax, position, metricType, minValue, maxValue, avgValue, createdAt)
    const benchmarks: BenchmarkValues[] = [
      {
        id: "benchmark-1",
        ageMin: 14,
        ageMax: 16,
        position: "разыгрывающий",
        metricType: "height",
        minValue: 165,
        maxValue: 180,
        avgValue: 172,
        createdAt: new Date("2024-01-10")
      },
      {
        id: "benchmark-2", 
        ageMin: 14,
        ageMax: 16,
        position: "разыгрывающий",
        metricType: "shootingAccuracy",
        minValue: 65,
        maxValue: 85,
        avgValue: 75,
        createdAt: new Date("2024-01-10")
      },
      {
        id: "benchmark-3",
        ageMin: 16,
        ageMax: 18,
        position: "центровой",
        metricType: "height",
        minValue: 190,
        maxValue: 210,
        avgValue: 200,
        createdAt: new Date("2024-01-10")
      },
      {
        id: "benchmark-4",
        ageMin: 16,
        ageMax: 18,
        position: "центровой",
        metricType: "strength",
        minValue: 8,
        maxValue: 10,
        avgValue: 9,
        createdAt: new Date("2024-01-10")
      }
    ];

    benchmarks.forEach(benchmark => {
      this.benchmarkValues.set(benchmark.id, benchmark);
    });
  }

  // Groups
  async getGroups(): Promise<Group[]> {
    return Array.from(this.groups.values());
  }

  async getGroup(id: string): Promise<Group | undefined> {
    return this.groups.get(id);
  }

  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const id = randomUUID();
    const group: Group = {
      ...insertGroup,
      id,
      createdAt: new Date(),
    };
    this.groups.set(id, group);
    return group;
  }

  async updateGroup(id: string, insertGroup: Partial<InsertGroup>): Promise<Group | undefined> {
    const existing = this.groups.get(id);
    if (!existing) return undefined;
    
    const updated: Group = { ...existing, ...insertGroup };
    this.groups.set(id, updated);
    return updated;
  }

  async deleteGroup(id: string): Promise<boolean> {
    return this.groups.delete(id);
  }

  // Players
  async getPlayers(): Promise<Player[]> {
    return Array.from(this.players.values());
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async getPlayersByGroup(groupId: string): Promise<Player[]> {
    return Array.from(this.players.values()).filter(p => p.groupId === groupId);
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const id = randomUUID();
    const player: Player = {
      ...insertPlayer,
      id,
      createdAt: new Date(),
    };
    this.players.set(id, player);
    return player;
  }

  async updatePlayer(id: string, insertPlayer: Partial<InsertPlayer>): Promise<Player | undefined> {
    const existing = this.players.get(id);
    if (!existing) return undefined;
    
    const updated: Player = { ...existing, ...insertPlayer };
    this.players.set(id, updated);
    return updated;
  }

  async deletePlayer(id: string): Promise<boolean> {
    return this.players.delete(id);
  }

  // Trainings
  async getTrainings(): Promise<Training[]> {
    return Array.from(this.trainings.values());
  }

  async getTraining(id: string): Promise<Training | undefined> {
    return this.trainings.get(id);
  }

  async getTrainingsByGroup(groupId: string): Promise<Training[]> {
    return Array.from(this.trainings.values()).filter(t => t.groupId === groupId);
  }

  async getTrainingsByDate(date: string): Promise<Training[]> {
    return Array.from(this.trainings.values()).filter(t => t.date === date);
  }

  async createTraining(insertTraining: InsertTraining): Promise<Training> {
    const id = randomUUID();
    const training: Training = {
      ...insertTraining,
      id,
      createdAt: new Date(),
    };
    this.trainings.set(id, training);
    return training;
  }

  async updateTraining(id: string, insertTraining: Partial<InsertTraining>): Promise<Training | undefined> {
    const existing = this.trainings.get(id);
    if (!existing) return undefined;
    
    const updated: Training = { ...existing, ...insertTraining };
    this.trainings.set(id, updated);
    return updated;
  }

  async deleteTraining(id: string): Promise<boolean> {
    return this.trainings.delete(id);
  }

  // Attendance
  async getAttendanceByTraining(trainingId: string): Promise<Attendance[]> {
    return Array.from(this.attendance.values()).filter(a => a.trainingId === trainingId);
  }

  async getAttendanceByPlayer(playerId: string): Promise<Attendance[]> {
    return Array.from(this.attendance.values()).filter(a => a.playerId === playerId);
  }

  async createAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const id = randomUUID();
    const attendance: Attendance = {
      ...insertAttendance,
      id,
      createdAt: new Date(),
    };
    this.attendance.set(id, attendance);
    return attendance;
  }

  async updateAttendance(id: string, insertAttendance: Partial<InsertAttendance>): Promise<Attendance | undefined> {
    const existing = this.attendance.get(id);
    if (!existing) return undefined;
    
    const updated: Attendance = { ...existing, ...insertAttendance };
    this.attendance.set(id, updated);
    return updated;
  }

  // Payments
  async getPayments(): Promise<Payment[]> {
    return Array.from(this.payments.values());
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async getPaymentsByPlayer(playerId: string): Promise<Payment[]> {
    return Array.from(this.payments.values()).filter(p => p.playerId === playerId);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(id: string, insertPayment: Partial<InsertPayment>): Promise<Payment | undefined> {
    const existing = this.payments.get(id);
    if (!existing) return undefined;
    
    const updated: Payment = { ...existing, ...insertPayment };
    this.payments.set(id, updated);
    return updated;
  }

  async deletePayment(id: string): Promise<boolean> {
    return this.payments.delete(id);
  }

  // Player Metrics
  async getPlayerMetrics(playerId: string): Promise<PlayerMetrics[]> {
    return Array.from(this.playerMetrics.values()).filter(m => m.playerId === playerId);
  }

  async getLatestPlayerMetrics(playerId: string): Promise<PlayerMetrics | undefined> {
    const metrics = await this.getPlayerMetrics(playerId);
    return metrics.sort((a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime())[0];
  }

  async createPlayerMetrics(insertMetrics: InsertPlayerMetrics): Promise<PlayerMetrics> {
    const id = randomUUID();
    const metrics: PlayerMetrics = {
      ...insertMetrics,
      id,
      createdAt: new Date(),
    };
    this.playerMetrics.set(id, metrics);
    return metrics;
  }

  async updatePlayerMetrics(id: string, insertMetrics: Partial<InsertPlayerMetrics>): Promise<PlayerMetrics | undefined> {
    const existing = this.playerMetrics.get(id);
    if (!existing) return undefined;
    
    const updated: PlayerMetrics = { ...existing, ...insertMetrics };
    this.playerMetrics.set(id, updated);
    return updated;
  }

  async deletePlayerMetrics(id: string): Promise<boolean> {
    return this.playerMetrics.delete(id);
  }

  // Player Goals
  async getPlayerGoals(playerId: string): Promise<PlayerGoals[]> {
    return Array.from(this.playerGoals.values()).filter(g => g.playerId === playerId);
  }

  async getActivePlayerGoals(playerId: string): Promise<PlayerGoals[]> {
    const goals = await this.getPlayerGoals(playerId);
    return goals.filter(g => g.status === 'active');
  }

  async createPlayerGoal(insertGoal: InsertPlayerGoals): Promise<PlayerGoals> {
    const id = randomUUID();
    const goal: PlayerGoals = {
      ...insertGoal,
      id,
      createdAt: new Date(),
    };
    this.playerGoals.set(id, goal);
    return goal;
  }

  async updatePlayerGoal(id: string, insertGoal: Partial<InsertPlayerGoals>): Promise<PlayerGoals | undefined> {
    const existing = this.playerGoals.get(id);
    if (!existing) return undefined;
    
    const updated: PlayerGoals = { ...existing, ...insertGoal };
    this.playerGoals.set(id, updated);
    return updated;
  }

  async deletePlayerGoal(id: string): Promise<boolean> {
    return this.playerGoals.delete(id);
  }

  // Benchmark Values
  async getBenchmarkValues(): Promise<BenchmarkValues[]> {
    return Array.from(this.benchmarkValues.values());
  }

  async getBenchmarkValuesByPosition(position: string): Promise<BenchmarkValues[]> {
    return Array.from(this.benchmarkValues.values()).filter(b => b.position === position);
  }

  async getBenchmarkValuesByAge(age: number, position: string): Promise<BenchmarkValues[]> {
    return Array.from(this.benchmarkValues.values()).filter(
      b => b.position === position && age >= b.ageMin && age <= b.ageMax
    );
  }

  async createBenchmarkValue(insertValue: InsertBenchmarkValues): Promise<BenchmarkValues> {
    const id = randomUUID();
    const value: BenchmarkValues = {
      ...insertValue,
      id,
      createdAt: new Date(),
    };
    this.benchmarkValues.set(id, value);
    return value;
  }

  async updateBenchmarkValue(id: string, insertValue: Partial<InsertBenchmarkValues>): Promise<BenchmarkValues | undefined> {
    const existing = this.benchmarkValues.get(id);
    if (!existing) return undefined;
    
    const updated: BenchmarkValues = { ...existing, ...insertValue };
    this.benchmarkValues.set(id, updated);
    return updated;
  }

  async deleteBenchmarkValue(id: string): Promise<boolean> {
    return this.benchmarkValues.delete(id);
  }
}

/**
 * Реализация хранилища на основе PostgreSQL через Drizzle ORM. При наличии
 * переменной окружения DATABASE_URL вместо MemStorage будет использовано
 * постоянное хранилище DBStorage. Методы повторяют интерфейс IStorage.
 */
export class DBStorage implements IStorage {
  // Groups
  async getGroups() {
    return await db.select().from(groups);
  }
  async getGroup(id: string) {
    const res = await db.select().from(groups).where(eq(groups.id, id));
    return res[0];
  }
  async createGroup(group: InsertGroup) {
    const [created] = await db.insert(groups).values(group).returning();
    return created;
  }
  async updateGroup(id: string, group: Partial<InsertGroup>) {
    const [updated] = await db
      .update(groups)
      .set(group)
      .where(eq(groups.id, id))
      .returning();
    return updated;
  }
  async deleteGroup(id: string) {
    const [deleted] = await db
      .delete(groups)
      .where(eq(groups.id, id))
      .returning();
    return !!deleted;
  }

  // Players
  async getPlayers() {
    return await db.select().from(players);
  }
  async getPlayer(id: string) {
    const res = await db.select().from(players).where(eq(players.id, id));
    return res[0];
  }
  async getPlayersByGroup(groupId: string) {
    return await db.select().from(players).where(eq(players.groupId, groupId));
  }
  async createPlayer(player: InsertPlayer) {
    const [created] = await db.insert(players).values(player).returning();
    return created;
  }
  async updatePlayer(id: string, player: Partial<InsertPlayer>) {
    const [updated] = await db
      .update(players)
      .set(player)
      .where(eq(players.id, id))
      .returning();
    return updated;
  }
  async deletePlayer(id: string) {
    const [deleted] = await db
      .delete(players)
      .where(eq(players.id, id))
      .returning();
    return !!deleted;
  }

  // Trainings
  async getTrainings() {
    return await db.select().from(trainings);
  }
  async getTraining(id: string) {
    const res = await db
      .select()
      .from(trainings)
      .where(eq(trainings.id, id));
    return res[0];
  }
  async getTrainingsByGroup(groupId: string) {
    return await db
      .select()
      .from(trainings)
      .where(eq(trainings.groupId, groupId));
  }
  async getTrainingsByDate(date: string) {
    return await db
      .select()
      .from(trainings)
      .where(eq(trainings.date, date));
  }
  async createTraining(training: InsertTraining) {
    const [created] = await db.insert(trainings).values(training).returning();
    return created;
  }
  async updateTraining(id: string, training: Partial<InsertTraining>) {
    const [updated] = await db
      .update(trainings)
      .set(training)
      .where(eq(trainings.id, id))
      .returning();
    return updated;
  }
  async deleteTraining(id: string) {
    const [deleted] = await db
      .delete(trainings)
      .where(eq(trainings.id, id))
      .returning();
    return !!deleted;
  }

  // Attendance
  async getAttendanceByTraining(trainingId: string) {
    return await db
      .select()
      .from(attendance)
      .where(eq(attendance.trainingId, trainingId));
  }
  async getAttendanceByPlayer(playerId: string) {
    return await db
      .select()
      .from(attendance)
      .where(eq(attendance.playerId, playerId));
  }
  async createAttendance(attObj: InsertAttendance) {
    const [created] = await db.insert(attendance).values(attObj).returning();
    return created;
  }
  async updateAttendance(id: string, attObj: Partial<InsertAttendance>) {
    const [updated] = await db
      .update(attendance)
      .set(attObj)
      .where(eq(attendance.id, id))
      .returning();
    return updated;
  }

  // Payments
  async getPayments() {
    return await db.select().from(payments);
  }
  async getPayment(id: string) {
    const res = await db
      .select()
      .from(payments)
      .where(eq(payments.id, id));
    return res[0];
  }
  async getPaymentsByPlayer(playerId: string) {
    return await db
      .select()
      .from(payments)
      .where(eq(payments.playerId, playerId));
  }
  async createPayment(payment: InsertPayment) {
    const [created] = await db.insert(payments).values(payment).returning();
    return created;
  }
  async updatePayment(id: string, payment: Partial<InsertPayment>) {
    const [updated] = await db
      .update(payments)
      .set(payment)
      .where(eq(payments.id, id))
      .returning();
    return updated;
  }
  async deletePayment(id: string) {
    const [deleted] = await db
      .delete(payments)
      .where(eq(payments.id, id))
      .returning();
    return !!deleted;
  }

  // Player Metrics
  async getPlayerMetrics(playerId: string) {
    return await db
      .select()
      .from(playerMetrics)
      .where(eq(playerMetrics.playerId, playerId));
  }
  async getLatestPlayerMetrics(playerId: string) {
    const res = await db
      .select()
      .from(playerMetrics)
      .where(eq(playerMetrics.playerId, playerId))
      .orderBy(playerMetrics.recordDate.desc())
      .limit(1);
    return res[0];
  }
  async createPlayerMetrics(metricsObj: InsertPlayerMetrics) {
    const [created] = await db
      .insert(playerMetrics)
      .values(metricsObj)
      .returning();
    return created;
  }
  async updatePlayerMetrics(id: string, metricsObj: Partial<InsertPlayerMetrics>) {
    const [updated] = await db
      .update(playerMetrics)
      .set(metricsObj)
      .where(eq(playerMetrics.id, id))
      .returning();
    return updated;
  }
  async deletePlayerMetrics(id: string) {
    const [deleted] = await db
      .delete(playerMetrics)
      .where(eq(playerMetrics.id, id))
      .returning();
    return !!deleted;
  }

  // Player Goals
  async getPlayerGoals(playerId: string) {
    return await db
      .select()
      .from(playerGoals)
      .where(eq(playerGoals.playerId, playerId));
  }
  async getActivePlayerGoals(playerId: string) {
    return await db
      .select()
      .from(playerGoals)
      .where(and(eq(playerGoals.playerId, playerId), eq(playerGoals.status, "active")));
  }
  async createPlayerGoal(goal: InsertPlayerGoals) {
    const [created] = await db
      .insert(playerGoals)
      .values(goal)
      .returning();
    return created;
  }
  async updatePlayerGoal(id: string, goal: Partial<InsertPlayerGoals>) {
    const [updated] = await db
      .update(playerGoals)
      .set(goal)
      .where(eq(playerGoals.id, id))
      .returning();
    return updated;
  }
  async deletePlayerGoal(id: string) {
    const [deleted] = await db
      .delete(playerGoals)
      .where(eq(playerGoals.id, id))
      .returning();
    return !!deleted;
  }

  // Benchmark Values
  async getBenchmarkValues() {
    return await db.select().from(benchmarkValues);
  }
  async getBenchmarkValuesByPosition(position: string) {
    return await db
      .select()
      .from(benchmarkValues)
      .where(eq(benchmarkValues.position, position));
  }
  async getBenchmarkValuesByAge(age: number, position: string) {
    return await db
      .select()
      .from(benchmarkValues)
      .where(
        and(
          eq(benchmarkValues.position, position),
          benchmarkValues.ageMin.lte(age),
          benchmarkValues.ageMax.gte(age),
        ),
      );
  }
  async createBenchmarkValue(value: InsertBenchmarkValues) {
    const [created] = await db
      .insert(benchmarkValues)
      .values(value)
      .returning();
    return created;
  }
  async updateBenchmarkValue(id: string, value: Partial<InsertBenchmarkValues>) {
    const [updated] = await db
      .update(benchmarkValues)
      .set(value)
      .where(eq(benchmarkValues.id, id))
      .returning();
    return updated;
  }
  async deleteBenchmarkValue(id: string) {
    const [deleted] = await db
      .delete(benchmarkValues)
      .where(eq(benchmarkValues.id, id))
      .returning();
    return !!deleted;
  }
}

// Выбираем реализацию хранилища исходя из наличия DATABASE_URL. Если
// переменная установлена, подключаем PostgreSQL через DBStorage.
export const storage: IStorage = process.env.DATABASE_URL ? new DBStorage() : new MemStorage();
