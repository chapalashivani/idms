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
-- Table structure for table `tbl_folder_structure_closure`
--

CREATE TABLE `tbl_folder_structure_closure` (
  `id_ancestor` varchar(255) NOT NULL,
  `id_descendant` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tbl_folder_structure_closure`
--

INSERT INTO `tbl_folder_structure_closure` (`id_ancestor`, `id_descendant`) VALUES
('0c24d0b2-60d8-4f51-a8a9-23b931da1182', '0c24d0b2-60d8-4f51-a8a9-23b931da1182'),
('290ab6d7-0fae-4717-b412-06355b8bdb0d', '290ab6d7-0fae-4717-b412-06355b8bdb0d'),
('290ab6d7-0fae-4717-b412-06355b8bdb0d', '87fa0d09-6e65-4d01-bb0a-912ddb60c99e'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '0c24d0b2-60d8-4f51-a8a9-23b931da1182'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '290ab6d7-0fae-4717-b412-06355b8bdb0d'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '5edc5c83-360b-4cf4-a35a-3f9f7bf66103'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', '87fa0d09-6e65-4d01-bb0a-912ddb60c99e'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', 'ab9c055a-29c0-4dcc-a6a6-03a8b267f269'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', 'b2d7f020-7490-4239-b401-d8309d3257b5'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', 'df30f4e3-8e70-41dc-a682-7e8ffd88922e'),
('5edc5c83-360b-4cf4-a35a-3f9f7bf66103', 'ef2e493d-853e-4684-bb87-2aaf93337199'),
('87fa0d09-6e65-4d01-bb0a-912ddb60c99e', '87fa0d09-6e65-4d01-bb0a-912ddb60c99e'),
('ab9c055a-29c0-4dcc-a6a6-03a8b267f269', '290ab6d7-0fae-4717-b412-06355b8bdb0d'),
('ab9c055a-29c0-4dcc-a6a6-03a8b267f269', '87fa0d09-6e65-4d01-bb0a-912ddb60c99e'),
('ab9c055a-29c0-4dcc-a6a6-03a8b267f269', 'ab9c055a-29c0-4dcc-a6a6-03a8b267f269'),
('ab9c055a-29c0-4dcc-a6a6-03a8b267f269', 'b2d7f020-7490-4239-b401-d8309d3257b5'),
('ab9c055a-29c0-4dcc-a6a6-03a8b267f269', 'ef2e493d-853e-4684-bb87-2aaf93337199'),
('b2d7f020-7490-4239-b401-d8309d3257b5', '290ab6d7-0fae-4717-b412-06355b8bdb0d'),
('b2d7f020-7490-4239-b401-d8309d3257b5', '87fa0d09-6e65-4d01-bb0a-912ddb60c99e'),
('b2d7f020-7490-4239-b401-d8309d3257b5', 'b2d7f020-7490-4239-b401-d8309d3257b5'),
('df30f4e3-8e70-41dc-a682-7e8ffd88922e', 'df30f4e3-8e70-41dc-a682-7e8ffd88922e'),
('ef2e493d-853e-4684-bb87-2aaf93337199', 'ef2e493d-853e-4684-bb87-2aaf93337199');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `tbl_folder_structure_closure`
--
ALTER TABLE `tbl_folder_structure_closure`
  ADD PRIMARY KEY (`id_ancestor`,`id_descendant`),
  ADD KEY `IDX_14fb6d634e4dc4e978bbfdb4c9` (`id_ancestor`),
  ADD KEY `IDX_1d9fd35bb2eb2ea41b8dfaea3c` (`id_descendant`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `tbl_folder_structure_closure`
--
ALTER TABLE `tbl_folder_structure_closure`
  ADD CONSTRAINT `FK_14fb6d634e4dc4e978bbfdb4c9d` FOREIGN KEY (`id_ancestor`) REFERENCES `tbl_folder_structure` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `FK_1d9fd35bb2eb2ea41b8dfaea3c2` FOREIGN KEY (`id_descendant`) REFERENCES `tbl_folder_structure` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
