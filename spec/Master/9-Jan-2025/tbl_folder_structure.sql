-- phpMyAdmin SQL Dump
-- version 5.1.1deb5ubuntu1
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Jan 08, 2025 at 07:23 PM
-- Server version: 8.0.40-0ubuntu0.22.04.1
-- PHP Version: 8.1.2-1ubuntu2.20

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `idms_backend`
--

-- --------------------------------------------------------

--
-- Table structure for table `tbl_folder_structure`
--

CREATE TABLE `tbl_folder_structure` (
  `id` varchar(36) NOT NULL,
  `folder_name` varchar(255) NOT NULL,
  `version` varchar(255) NOT NULL DEFAULT '1.0.0',
  `sub_folder_count` int DEFAULT NULL,
  `is_root` tinyint NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deleted_at` timestamp NULL DEFAULT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  `is_deleted` tinyint NOT NULL DEFAULT '0',
  `parentId` varchar(36) DEFAULT NULL,
  `departmentId` varchar(36) DEFAULT NULL,
  `createdById` varchar(36) DEFAULT NULL,
  `updatedById` varchar(36) DEFAULT NULL,
  `deletedById` varchar(36) DEFAULT NULL,
  `is_multiple` tinyint NOT NULL DEFAULT '0',
  `field_name` varchar(255) DEFAULT NULL,
  `folder_path` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tbl_folder_structure`
--

INSERT INTO `tbl_folder_structure` (`id`, `folder_name`, `version`, `sub_folder_count`, `is_root`, `created_at`, `updated_at`, `deleted_at`, `is_active`, `is_deleted`, `parentId`, `departmentId`, `createdById`, `updatedById`, `deletedById`, `is_multiple`, `field_name`, `folder_path`) VALUES
('0c24d0b2-60d8-4f51-a8a9-23b931da1182', 'New Mail', '1.0', NULL, 0, '2025-01-08 18:12:33.558494', '2025-01-08 18:12:33.558494', NULL, 1, 0, '5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 0, NULL, 'File Number/New Mail'),
('290ab6d7-0fae-4717-b412-06355b8bdb0d', 'Statement of Loss', '1.0', 1, 0, '2025-01-08 18:12:34.702370', '2025-01-08 18:12:34.702370', NULL, 1, 0, 'b2d7f020-7490-4239-b401-d8309d3257b5', '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 0, NULL, 'File Number/Claimant/No-fault-F2/Statement of Loss'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', 'File Number', '1.0', 3, 1, '2025-01-08 18:12:33.419655', '2025-01-08 18:12:33.419655', NULL, 1, 0, NULL, '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 0, NULL, 'File Number'),
('87fa0d09-6e65-4d01-bb0a-912ddb60c99e', 'Service Provider', '1.0', NULL, 0, '2025-01-08 18:12:34.938744', '2025-01-08 18:12:34.938744', NULL, 1, 0, '290ab6d7-0fae-4717-b412-06355b8bdb0d', '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 1, 'service_provider', 'File Number/Claimant/No-fault-F2/Statement of Loss/Service Provider'),
('ab9c055a-29c0-4dcc-a6a6-03a8b267f269', 'Claimant', '1.0', 2, 0, '2025-01-08 18:12:33.912126', '2025-01-08 18:12:33.912126', NULL, 1, 0, '5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 1, 'claimant', 'File Number/Claimant'),
('b2d7f020-7490-4239-b401-d8309d3257b5', 'No-fault-F2', '1.0', 1, 0, '2025-01-08 18:12:34.429258', '2025-01-08 18:12:34.429258', NULL, 1, 0, 'ab9c055a-29c0-4dcc-a6a6-03a8b267f269', '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 0, NULL, 'File Number/Claimant/No-fault-F2'),
('df30f4e3-8e70-41dc-a682-7e8ffd88922e', 'Incident Detail', '1.0', NULL, 0, '2025-01-08 18:12:33.697798', '2025-01-08 18:12:33.697798', NULL, 1, 0, '5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 0, NULL, 'File Number/Incident Detail'),
('ef2e493d-853e-4684-bb87-2aaf93337199', 'Representative', '1.0', NULL, 0, '2025-01-08 18:12:35.131279', '2025-01-08 18:12:35.131279', NULL, 1, 0, 'ab9c055a-29c0-4dcc-a6a6-03a8b267f269', '344debed-15fc-43a4-bbd6-27e0cbbfcdd7', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 0, NULL, 'File Number/Claimant/Representative');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `tbl_folder_structure`
--
ALTER TABLE `tbl_folder_structure`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_0c7d6c75b31abab15016b89c30e` (`parentId`),
  ADD KEY `FK_07fafa78ee72a4300e54054c3e8` (`departmentId`),
  ADD KEY `FK_593477e53dbf9cb6eade0af56b5` (`createdById`),
  ADD KEY `FK_3c2bf43301b13315a0a2b2ebb4b` (`updatedById`),
  ADD KEY `FK_7164fdf2d12a47ca64d920b7a7f` (`deletedById`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `tbl_folder_structure`
--
ALTER TABLE `tbl_folder_structure`
  ADD CONSTRAINT `FK_07fafa78ee72a4300e54054c3e8` FOREIGN KEY (`departmentId`) REFERENCES `tbl_department` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `FK_0c7d6c75b31abab15016b89c30e` FOREIGN KEY (`parentId`) REFERENCES `tbl_folder_structure` (`id`),
  ADD CONSTRAINT `FK_3c2bf43301b13315a0a2b2ebb4b` FOREIGN KEY (`updatedById`) REFERENCES `tbl_account` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `FK_593477e53dbf9cb6eade0af56b5` FOREIGN KEY (`createdById`) REFERENCES `tbl_account` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `FK_7164fdf2d12a47ca64d920b7a7f` FOREIGN KEY (`deletedById`) REFERENCES `tbl_account` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
