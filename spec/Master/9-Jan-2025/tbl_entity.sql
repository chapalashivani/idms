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
-- Table structure for table `tbl_entity`
--

CREATE TABLE `tbl_entity` (
  `id` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `entity_type` enum('document','folder') NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deleted_at` timestamp NULL DEFAULT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  `is_deleted` tinyint NOT NULL DEFAULT '0',
  `structureId` varchar(36) DEFAULT NULL,
  `createdById` varchar(36) DEFAULT NULL,
  `updatedById` varchar(36) DEFAULT NULL,
  `deletedById` varchar(36) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tbl_entity`
--

INSERT INTO `tbl_entity` (`id`, `name`, `entity_type`, `created_at`, `updated_at`, `deleted_at`, `is_active`, `is_deleted`, `structureId`, `createdById`, `updatedById`, `deletedById`) VALUES
('10537864-0458-4de4-a171-2b2fcd63e1eb', 'MV-104', 'document', '2025-01-08 11:27:10.163084', '2025-01-08 11:27:10.163084', NULL, 1, 0, 'df30f4e3-8e70-41dc-a682-7e8ffd88922e', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('236501de-0610-4b64-a290-e757be257e46', 'Incident Detail', 'folder', '2025-01-08 11:02:17.458627', '2025-01-08 11:02:17.458627', NULL, 1, 0, 'df30f4e3-8e70-41dc-a682-7e8ffd88922e', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('2f9258c5-ef75-4296-8784-b920f6c990be', 'Service Provider', 'folder', '2025-01-08 11:17:54.867166', '2025-01-08 11:17:54.867166', NULL, 1, 0, '87fa0d09-6e65-4d01-bb0a-912ddb60c99e', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('32960d01-5b4e-4f73-8d5b-e209d0db03bc', 'Statement of Loss', 'folder', '2025-01-08 11:11:46.081155', '2025-01-08 11:11:46.081155', NULL, 1, 0, '290ab6d7-0fae-4717-b412-06355b8bdb0d', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('46d19512-704d-45ce-aed0-d6f674c61e08', 'NF-2', 'document', '2025-01-08 11:22:50.070013', '2025-01-08 23:48:26.186285', NULL, 1, 0, 'ef2e493d-853e-4684-bb87-2aaf93337199', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('48369449-f29e-4ae9-9fc4-31b00d4096b2', 'Representative', 'folder', '2025-01-08 11:15:11.955115', '2025-01-08 11:15:11.955115', NULL, 1, 0, 'ef2e493d-853e-4684-bb87-2aaf93337199', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('664d3f80-e669-414a-99c8-c0bdbacd27e3', 'New Mail', 'folder', '2025-01-08 11:00:48.216370', '2025-01-08 11:00:48.216370', NULL, 1, 0, '0c24d0b2-60d8-4f51-a8a9-23b931da1182', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', 'File Number', 'folder', '2025-01-08 10:58:09.767291', '2025-01-08 10:58:09.767291', NULL, 1, 0, '5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('c6c9cd61-8aae-479a-a18e-2798cb259481', 'No-fault-F2', 'folder', '2025-01-08 11:09:08.197902', '2025-01-08 11:09:08.197902', NULL, 1, 0, 'b2d7f020-7490-4239-b401-d8309d3257b5', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL),
('dbcf92f0-2041-4e95-85f3-c3121c65141a', 'Claimant', 'folder', '2025-01-08 11:04:12.297410', '2025-01-08 11:04:12.297410', NULL, 1, 0, 'ab9c055a-29c0-4dcc-a6a6-03a8b267f269', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `tbl_entity`
--
ALTER TABLE `tbl_entity`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_68a665e787433b71d55b38f5e71` (`structureId`),
  ADD KEY `FK_3c3960339ee7c5e14f96aab4dcf` (`createdById`),
  ADD KEY `FK_43a794e155045b212b90ffa919c` (`updatedById`),
  ADD KEY `FK_04d07978b5c3890bf86dc2a3871` (`deletedById`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `tbl_entity`
--
ALTER TABLE `tbl_entity`
  ADD CONSTRAINT `FK_04d07978b5c3890bf86dc2a3871` FOREIGN KEY (`deletedById`) REFERENCES `tbl_account` (`id`),
  ADD CONSTRAINT `FK_3c3960339ee7c5e14f96aab4dcf` FOREIGN KEY (`createdById`) REFERENCES `tbl_account` (`id`),
  ADD CONSTRAINT `FK_43a794e155045b212b90ffa919c` FOREIGN KEY (`updatedById`) REFERENCES `tbl_account` (`id`),
  ADD CONSTRAINT `FK_68a665e787433b71d55b38f5e71` FOREIGN KEY (`structureId`) REFERENCES `tbl_folder_structure` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
