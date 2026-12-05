-- MySQL dump 10.13  Distrib 9.7.0, for Win64 (x86_64)
--
-- Host: localhost    Database: laundrywise_db
-- ------------------------------------------------------
-- Server version	9.7.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '0fa0bfc8-4082-11f1-8058-d49390321e1f:1-349';

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `role` varchar(50) NOT NULL,
  `action` varchar(100) NOT NULL,
  `details` text NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,'hello','Admin','User Login','hello logged into the system.','2026-12-02 13:27:38'),(2,'hello','Admin','User Login','hello logged into the system.','2026-12-03 04:39:57'),(3,'hello','Admin','Updated Payment Status','Updated TRX-001 payment to paid.','2026-12-03 04:42:20'),(4,'hello','Admin','User Login','hello logged into the system.','2026-12-03 08:19:41'),(5,'hello','Admin','User Login','hello logged into the system.','2026-12-03 08:51:46'),(6,'hello','Admin','User Login','hello logged into the system.','2026-12-03 11:08:51'),(7,'emp','Employee','User Login','emp logged into the system.','2026-12-03 12:54:14'),(8,'emp','Employee','User Login','emp logged into the system.','2026-12-03 12:59:50'),(9,'hello','Admin','User Login','hello logged into the system.','2026-12-03 14:41:19'),(10,'hello','Admin','User Login','hello logged into the system.','2026-12-03 14:41:42'),(11,'hello','Admin','User Login','hello logged into the system.','2026-12-04 03:17:13'),(12,'emp','Employee','User Login','emp logged into the system.','2026-12-04 04:07:30'),(13,'emp','Employee','Updated Order Status','Updated ORD-001 status to pending.','2026-12-04 05:27:35'),(14,'emp','Employee','Updated Order Status','Updated ORD-001 status to washing.','2026-12-04 05:27:35'),(15,'emp','Employee','Updated Order Status','Updated ORD-001 status to drying.','2026-12-04 05:27:36'),(16,'emp','Employee','Updated Order Status','Updated ORD-001 status to ready.','2026-12-04 05:27:37'),(17,'emp','Employee','Updated Order Status','Updated ORD-001 status to completed.','2026-12-04 05:27:41'),(18,'emp','Employee','Updated Order Status','Updated ORD-001 status to pending.','2026-12-04 05:27:57'),(19,'emp','Employee','Updated Order Status','Updated ORD-001 status to washing.','2026-12-04 05:27:58'),(20,'emp','Employee','Updated Order Status','Updated ORD-001 status to drying.','2026-12-04 05:27:59'),(21,'emp','Employee','Updated Order Status','Updated ORD-001 status to washing.','2026-12-04 05:28:00'),(22,'emp','Employee','Updated Order Status','Updated ORD-001 status to drying.','2026-12-04 05:28:30'),(23,'emp','Employee','Updated Order Status','Updated ORD-001 status to ready.','2026-12-04 05:28:31'),(24,'emp','Employee','Updated Order Status','Updated ORD-001 status to completed.','2026-12-04 05:28:33'),(25,'emp','Employee','Updated Order Status','Updated ORD-001 status to washing.','2026-12-04 05:29:07'),(26,'emp','Employee','Updated Order Status','Updated ORD-001 status to pending.','2026-12-04 05:29:53'),(27,'emp','Employee','Updated Order Status','Updated ORD-001 status to completed.','2026-12-04 05:29:54'),(28,'emp','Employee','Updated Order Status','Updated ORD-001 status to ready.','2026-12-04 05:29:56'),(29,'emp','Employee','Updated Order Status','Updated ORD-001 status to drying.','2026-12-04 05:29:57'),(30,'emp','Employee','Updated Order Status','Updated ORD-001 status to washing.','2026-12-04 05:29:58'),(31,'emp','Employee','Updated Order Status','Updated ORD-001 status to pending.','2026-12-04 05:29:59'),(32,'emp','Employee','Updated Order Status','Updated ORD-001 status to ready.','2026-12-04 05:30:00'),(33,'emp','Employee','Updated Order Status','Updated ORD-001 status to completed.','2026-12-04 05:30:01'),(34,'emp','Employee','Updated Order Status','Updated ORD-001 status to ready.','2026-12-04 05:30:02'),(35,'emp','Employee','Updated Order Status','Updated ORD-001 status to washing.','2026-12-04 05:30:03'),(36,'emp','Employee','Updated Order Status','Updated ORD-001 status to ready.','2026-12-04 05:30:04'),(37,'emp','Employee','Updated Order Status','Updated ORD-001 status to completed.','2026-12-04 05:30:11'),(38,'hello','Admin','User Login','hello logged into the system.','2026-12-04 06:16:31'),(39,'hello','Admin','Updated Order Status','Updated ORD-001 status to pending.','2026-12-04 07:10:50'),(40,'hello','Admin','User Login','hello logged into the system.','2026-12-04 07:11:27'),(41,'hello','Admin','Updated Order Status','Updated ORD-001 status to completed.','2026-12-04 09:15:50'),(42,'hello','Admin','User Login','hello logged into the system.','2026-12-04 11:08:56'),(43,'hello','Admin','Created Transaction','Created TRX-002 for asd (₱21300.00).','2026-12-04 11:56:16'),(44,'hello','Admin','Updated Order Status','Updated ORD-002 status to completed.','2026-12-04 11:56:51'),(45,'hello','Admin','Updated Payment Status','Updated TRX-002 payment to paid.','2026-12-04 11:57:07'),(46,'hello','Admin','User Login','hello logged into the system.','2026-12-05 06:30:19'),(47,'hello','Admin','User Login','hello logged into the system.','2026-12-05 06:30:34'),(48,'emp','Employee','User Login','emp logged into the system.','2026-12-05 06:34:35'),(49,'hello','Admin','Updated User Status','Set user ID #5 status to Inactive.','2026-12-05 07:06:05'),(50,'hello','Admin','Updated User Status','Set user ID #5 status to Active.','2026-12-05 07:06:07'),(51,'hello','Admin','Updated Order Status','Updated ORD-002 status to pending.','2026-12-05 08:17:56'),(52,'hello','Admin','Updated Order Status','Updated ORD-002 status to washing.','2026-12-05 08:18:02'),(53,'hello','Admin','Updated Order Status','Updated ORD-002 status to pending.','2026-12-05 08:18:04'),(54,'hello','Admin','Updated Order Status','Updated ORD-002 status to completed.','2026-12-05 08:18:05'),(55,'hello','Admin','Updated Payment Status','Updated TRX-002 payment to pending.','2026-12-05 09:55:19'),(56,'hello','Admin','Updated Payment Status','Updated TRX-002 payment to paid.','2026-12-05 09:55:30'),(57,'emp','Employee','User Login','emp logged into the system.','2026-12-05 11:47:10'),(58,'hello','Admin','User Login','hello logged into the system.','2026-12-05 11:47:23'),(59,'emp','Employee','User Login','emp logged into the system.','2026-12-05 11:53:48'),(60,'emp','Employee','User Login','emp logged into the system.','2026-12-05 12:00:29'),(61,'emp','Employee','User Login','emp logged into the system.','2026-12-05 12:01:30'),(62,'emp','Employee','User Login','emp logged into the system.','2026-12-05 12:59:41'),(63,'hello','Admin','User Login','hello logged into the system.','2026-12-05 13:07:02'),(64,'hello','Admin','Added User','Added Employee account \"david\".','2026-12-05 13:20:29'),(65,'david','Employee','User Login','david logged into the system.','2026-12-05 13:21:12'),(66,'hello','Admin','Deleted User','Deleted user ID #6.','2026-12-05 13:21:36'),(67,'hello','Admin','Added User','Added Employee account \"john\".','2026-12-05 13:51:02'),(68,'john','Employee','User Login','john logged into the system.','2026-12-05 13:51:12'),(69,'hello','Admin','Deleted User','Deleted user ID #5.','2026-12-05 13:51:34'),(70,'admin','Admin','User Login','admin logged into the system.','2026-12-05 14:16:04'),(71,'john','Employee','User Login','john logged into the system.','2026-12-05 14:16:29'),(72,'admin','Admin','User Login','admin logged into the system.','2026-12-05 14:18:52'),(73,'admin','Admin','Updated User Status','Set user ID #7 status to Inactive.','2026-12-05 14:21:19'),(74,'admin','Admin','Added Service','Added service \"Wash\" (₱20.00/kg).','2026-12-05 14:22:58'),(75,'admin','Admin','Created Transaction','Created TRX-003 for Carl (₱240.00).','2026-12-05 14:24:38'),(76,'admin','Admin','Updated Payment Status','Updated TRX-003 payment to paid.','2026-12-05 14:25:46'),(77,'admin','Admin','Updated Order Status','Updated ORD-003 status to washing.','2026-12-05 14:26:20'),(78,'admin','Admin','Updated Order Status','Updated ORD-003 status to drying.','2026-12-05 14:26:22'),(79,'admin','Admin','Updated Order Status','Updated ORD-003 status to ready.','2026-12-05 14:26:24'),(80,'admin','Admin','Updated Order Status','Updated ORD-003 status to completed.','2026-12-05 14:26:26'),(81,'admin','Admin','Created Transaction','Created TRX-004 for Ariana (₱2000.00).','2026-12-05 14:27:54'),(82,'admin','Admin','Updated Payment Status','Updated TRX-004 payment to paid.','2026-12-05 14:29:41'),(83,'admin','Admin','Updated Order Status','Updated ORD-004 status to completed.','2026-12-05 14:30:04'),(84,'admin','Admin','Updated Payment Status','Updated TRX-001 payment to pending.','2026-12-05 14:30:23'),(85,'admin','Admin','Updated Payment Status','Updated TRX-002 payment to pending.','2026-12-05 14:30:24'),(86,'admin','Admin','Updated Payment Status','Updated TRX-003 payment to pending.','2026-12-05 14:30:25'),(87,'admin','Admin','Updated Payment Status','Updated TRX-003 payment to paid.','2026-12-05 14:31:01'),(88,'admin','Admin','Updated Payment Status','Updated TRX-002 payment to paid.','2026-12-05 14:31:02'),(89,'admin','Admin','Updated Payment Status','Updated TRX-001 payment to paid.','2026-12-05 14:31:04'),(90,'admin','Admin','User Login','admin logged into the system.','2026-12-05 14:33:14'),(91,'admin','Admin','Added Service','Added service \"Fold\" (₱10.00/kg).','2026-12-05 14:35:36'),(92,'admin','Admin','Created Transaction','Created TRX-005 for Bob (₱200.00).','2026-12-05 14:37:00'),(93,'admin','Admin','Updated Payment Status','Updated TRX-005 payment to paid.','2026-12-05 14:37:46'),(94,'admin','Admin','Updated Order Status','Updated ORD-005 status to completed.','2026-12-05 14:38:25'),(95,'admin','Admin','Added User','Added Employee account \"michael@example.com\".','2026-12-05 14:40:45'),(96,'admin','Admin','User Login','admin logged into the system.','2026-12-05 14:41:34'),(97,'admin','Admin','Updated User Status','Set user ID #7 status to Active.','2026-12-05 14:41:41'),(98,'john','Employee','User Login','john logged into the system.','2026-12-05 14:41:51'),(99,'michael@example.com','Employee','User Login','michael@example.com logged into the system.','2026-12-05 14:42:09'),(100,'michael@example.com','Employee','Updated Order Status','Updated ORD-005 status to drying.','2026-12-05 14:43:00'),(101,'michael@example.com','Employee','Updated Order Status','Updated ORD-004 status to washing.','2026-12-05 14:43:03'),(102,'michael@example.com','Employee','Created Transaction','Created TRX-006 for Karl (₱1200.00).','2026-12-05 14:43:51'),(103,'michael@example.com','Employee','Updated Order Status','Updated ORD-006 status to washing.','2026-12-05 14:44:37'),(104,'michael@example.com','Employee','Updated Order Status','Updated ORD-006 status to completed.','2026-12-05 14:44:38'),(105,'michael@example.com','Employee','Updated Order Status','Updated ORD-005 status to completed.','2026-12-05 14:44:39'),(106,'michael@example.com','Employee','Updated Order Status','Updated ORD-004 status to completed.','2026-12-05 14:44:41'),(107,'michael@example.com','Employee','Updated Payment Status','Updated TRX-006 payment to paid.','2026-12-05 14:44:57'),(108,'admin','Admin','User Login','admin logged into the system.','2026-12-05 14:45:27'),(109,'admin','Admin','Updated Service','Updated service \"Ironing, and Wash\".','2026-12-05 14:46:01');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_name` varchar(150) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `address` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES (1,'drake','09827364758','manila city','2026-12-02 02:23:39'),(2,'asd','asd','as','2026-12-04 11:56:16'),(3,'Carl','09847364758','Manila City','2026-12-05 14:24:38'),(4,'Ariana','0927364527','Pasay City','2026-12-05 14:27:54'),(5,'Bob','098273847362','Mandaluyong City','2026-12-05 14:37:00'),(6,'Karl','09999999999','Quezon City','2026-12-05 14:43:51');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expenses`
--

DROP TABLE IF EXISTS `expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expenses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `expense_name` varchar(150) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `expense_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expenses`
--

LOCK TABLES `expenses` WRITE;
/*!40000 ALTER TABLE `expenses` DISABLE KEYS */;
/*!40000 ALTER TABLE `expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `unit` enum('kg','piece','load') NOT NULL DEFAULT 'kg',
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'Wash and Fold',40.00,'kg','Active','2026-11-30 14:03:22'),(2,'Wash, Dry and Fold',50.00,'kg','Active','2026-11-30 14:03:22'),(3,'Dry Cleaning',100.00,'kg','Active','2026-11-30 14:03:22'),(4,'Ironing, and Wash',50.00,'kg','Active','2026-11-30 14:03:22'),(6,'Wash',20.00,'kg','Active','2026-12-05 14:22:58'),(7,'Fold',10.00,'kg','Active','2026-12-05 14:35:36');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `payment_status` enum('paid','pending') DEFAULT 'pending',
  `order_status` enum('pending','washing','drying','ready','completed') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `customer_id` (`customer_id`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,1,1200.00,'paid','completed','2026-12-02 02:23:39'),(2,2,21300.00,'paid','completed','2026-12-04 11:56:16'),(3,3,240.00,'paid','completed','2026-12-05 14:24:38'),(4,4,2000.00,'paid','completed','2026-12-05 14:27:54'),(5,5,200.00,'paid','completed','2026-12-05 14:37:00'),(6,6,1200.00,'paid','completed','2026-12-05 14:43:51');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('Admin','Employee') NOT NULL DEFAULT 'Employee',
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (4,'helloworld','hello','helloworld','Admin','Active','2026-11-30 03:35:11'),(7,'Jonh Doe','john','$2b$10$/zlOqN5LZIhzDOIqMjcdqOtPlAdaCOOfPQpb2jAXLqj/IwZCibRmS','Employee','Active','2026-12-05 13:51:02'),(8,'System Administrator','admin','$2b$12$cStbaVPeJnqRIYwqWVlrMeTOCkNYCKq1vDu7FMwozbC4FC2ex3N5m','Admin','Active','2026-12-05 14:15:52'),(9,'Michael','michael@example.com','$2b$10$PNmu84B9uvPDXaGqj9jYpeqMo8JdkBhjMcFXcKwfeq9/2ifvZVAv2','Employee','Active','2026-12-05 14:40:45');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-05 22:58:38
