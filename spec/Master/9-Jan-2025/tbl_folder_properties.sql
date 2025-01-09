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
-- Table structure for table `tbl_folder_properties`
--

CREATE TABLE `tbl_folder_properties` (
  `id` varchar(36) NOT NULL,
  `field_name` varchar(255) NOT NULL,
  `field_type` enum('Textbox','Datetime','Textarea') NOT NULL DEFAULT 'Textbox',
  `placeholder` varchar(255) NOT NULL,
  `is_mandatory` tinyint NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deleted_at` timestamp NULL DEFAULT NULL,
  `is_active` tinyint NOT NULL DEFAULT '1',
  `is_deleted` tinyint NOT NULL DEFAULT '0',
  `entitySettingId` varchar(36) DEFAULT NULL,
  `createdById` varchar(36) DEFAULT NULL,
  `updatedById` varchar(36) DEFAULT NULL,
  `deletedById` varchar(36) DEFAULT NULL,
  `label` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tbl_folder_properties`
--

INSERT INTO `tbl_folder_properties` (`id`, `field_name`, `field_type`, `placeholder`, `is_mandatory`, `created_at`, `updated_at`, `deleted_at`, `is_active`, `is_deleted`, `entitySettingId`, `createdById`, `updatedById`, `deletedById`, `label`) VALUES
('087b73b8-e44b-4794-9364-08518ff60ae8', 'insured_name', 'Textbox', 'Enter Insured Name', 0, '2025-01-08 10:58:09.936521', '2025-01-08 10:58:09.936521', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Insured Name'),
('0e5c58b6-8293-4022-96f9-48578afb8753', 'folder_description', 'Textbox', 'Enter Folder description', 0, '2025-01-08 11:00:48.357525', '2025-01-08 11:00:48.357525', NULL, 1, 0, '664d3f80-e669-414a-99c8-c0bdbacd27e3', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder description'),
('11e54265-ac4b-4187-8550-bf73c4d1bba3', 'tax_id', 'Textbox', 'Enter Tax ID', 0, '2025-01-08 11:17:55.029275', '2025-01-08 11:17:55.029275', NULL, 1, 0, '2f9258c5-ef75-4296-8784-b920f6c990be', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Tax ID'),
('17d2d44b-62f7-4bb5-82ad-e0afcaa96bda', 'folder_type', 'Textbox', 'Enter Folder type', 0, '2025-01-08 11:15:12.133222', '2025-01-08 11:15:12.133222', NULL, 1, 0, '48369449-f29e-4ae9-9fc4-31b00d4096b2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder type'),
('2ea20ec1-d144-44f9-883a-ebb92b278ad2', 'claimantid', 'Textbox', 'Enter CLAIMANTID', 0, '2025-01-08 11:04:12.416094', '2025-01-08 11:04:12.416094', NULL, 1, 0, 'dbcf92f0-2041-4e95-85f3-c3121c65141a', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'CLAIMANTID'),
('3366025a-c722-4295-9152-c7175b63c87f', 'nf_examiner', 'Textbox', 'Enter NF Examiner', 0, '2025-01-08 10:58:09.948549', '2025-01-08 10:58:09.948549', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'NF Examiner'),
('359cd5b8-48ab-4dad-95f1-9353e8c437dd', 'accident_info', 'Textbox', 'Enter Accident Info', 0, '2025-01-08 10:58:09.939804', '2025-01-08 10:58:09.939804', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Accident Info'),
('376f111a-c21e-4d7c-8f53-8732370c0df9', 'refernum', 'Textbox', 'Enter ReferNum', 0, '2025-01-08 11:27:10.421877', '2025-01-08 11:27:10.421877', NULL, 1, 0, '10537864-0458-4de4-a171-2b2fcd63e1eb', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'ReferNum'),
('3cd71a82-356e-4510-9c23-b74f07b9def8', 'folder_type', 'Textbox', 'Enter Folder type', 0, '2025-01-08 11:11:46.255502', '2025-01-08 11:11:46.255502', NULL, 1, 0, '32960d01-5b4e-4f73-8d5b-e209d0db03bc', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder type'),
('3f976e06-a627-4b0e-82e4-d26dde8bf8b4', 'document_description', 'Textbox', 'Enter Document description', 0, '2025-01-08 11:27:10.416928', '2025-01-08 11:27:10.416928', NULL, 1, 0, '10537864-0458-4de4-a171-2b2fcd63e1eb', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Document description'),
('48d35ade-24d3-44da-bec4-e33509026a28', 'document_description', 'Textbox', 'Enter Document description', 0, '2025-01-08 11:22:50.326172', '2025-01-08 11:22:50.326172', NULL, 1, 0, '46d19512-704d-45ce-aed0-d6f674c61e08', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Document description'),
('529d2cbf-c026-4135-a5ec-2ff9569c1bf7', 'pd_examiner', 'Textbox', 'Enter PD Examiner', 0, '2025-01-08 10:58:09.942388', '2025-01-08 10:58:09.942388', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'PD Examiner'),
('60853437-782a-48e5-9df9-d57be478f059', 'file_type', 'Textbox', 'Enter File Type', 0, '2025-01-08 10:58:09.931014', '2025-01-08 10:58:09.931014', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'File Type'),
('658c4a8f-b0b6-4f0d-8c4f-40dc2a14fc0d', 'date_of_loss', 'Textbox', 'Enter Date Of Loss', 0, '2025-01-08 10:58:09.938190', '2025-01-08 10:58:09.938190', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Date Of Loss'),
('668e0929-e04b-4546-b372-5ec8461b5f58', 'conversation_id', 'Textbox', 'Enter Conversation ID', 0, '2025-01-08 11:27:10.420119', '2025-01-08 11:27:10.420119', NULL, 1, 0, '10537864-0458-4de4-a171-2b2fcd63e1eb', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Conversation ID'),
('675c3876-e7d7-4a38-82aa-5c45ffd09b11', 'document_date', 'Datetime', 'Enter Document Date', 0, '2025-01-08 11:22:50.320709', '2025-01-08 11:22:50.320709', NULL, 1, 0, '46d19512-704d-45ce-aed0-d6f674c61e08', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Document Date'),
('716b1721-14cd-41bc-bd4e-e490224f2fb9', 'bi_examiner', 'Textbox', 'Enter BI Examiner', 0, '2025-01-08 10:58:09.946422', '2025-01-08 10:58:09.946422', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'BI Examiner'),
('7dfd16bc-563f-486a-81d0-adb652da0d88', 'folder_type', 'Textbox', 'Enter Folder type', 0, '2025-01-08 11:00:48.351406', '2025-01-08 11:00:48.351406', NULL, 1, 0, '664d3f80-e669-414a-99c8-c0bdbacd27e3', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder type'),
('94ad248d-ed22-473f-af09-0717277d9335', 'folder_type', 'Textbox', 'Enter Folder type', 0, '2025-01-08 11:04:12.411845', '2025-01-08 11:04:12.411845', NULL, 1, 0, 'dbcf92f0-2041-4e95-85f3-c3121c65141a', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder type'),
('976700ce-8bdc-46c1-8c88-2538a6143b3d', 'folder_description', 'Textbox', 'Enter Folder description', 0, '2025-01-08 11:17:55.026238', '2025-01-08 11:17:55.026238', NULL, 1, 0, '2f9258c5-ef75-4296-8784-b920f6c990be', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder description'),
('985e1bac-0e3c-464b-a061-7370d3099794', 'folder_description', 'Textbox', 'Enter Folder description', 0, '2025-01-08 11:11:46.259876', '2025-01-08 11:11:46.259876', NULL, 1, 0, '32960d01-5b4e-4f73-8d5b-e209d0db03bc', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder description'),
('9fb4e562-f8e2-43bd-aa55-a4c2a9eee01a', 'document_type', 'Textbox', 'Enter Document type', 0, '2025-01-08 11:27:10.414491', '2025-01-08 11:27:10.414491', NULL, 1, 0, '10537864-0458-4de4-a171-2b2fcd63e1eb', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Document type'),
('a2c5d61c-58ac-48b8-84c9-aac393cdf1d2', 'folder_description', 'Textbox', 'Enter Folder description', 0, '2025-01-08 11:02:17.738012', '2025-01-08 11:02:17.738012', NULL, 1, 0, '236501de-0610-4b64-a290-e757be257e46', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder description'),
('ace929da-14a3-46b0-8c71-f9dde5d8756f', 'do_not_update', 'Textbox', 'Enter Do Not Update', 0, '2025-01-08 11:04:12.417629', '2025-01-08 11:04:12.417629', NULL, 1, 0, 'dbcf92f0-2041-4e95-85f3-c3121c65141a', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Do Not Update'),
('aef0ee78-224d-416b-a90b-42839d4e1137', 'folder_type', 'Textbox', 'Enter Folder type', 0, '2025-01-08 11:09:08.364099', '2025-01-08 11:09:08.364099', NULL, 1, 0, 'c6c9cd61-8aae-479a-a18e-2798cb259481', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder type'),
('b0551670-df70-4ee7-9873-5adfc3bbdd8e', 'folder_description', 'Textbox', 'Enter Folder description', 0, '2025-01-08 11:09:08.366271', '2025-01-08 11:09:08.366271', NULL, 1, 0, 'c6c9cd61-8aae-479a-a18e-2798cb259481', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder description'),
('b3f10a92-1d35-4950-8323-207d9cf08d72', 'envelope_id', 'Textbox', 'Enter Envelope ID', 0, '2025-01-08 11:22:50.327567', '2025-01-08 11:22:50.327567', NULL, 1, 0, '46d19512-704d-45ce-aed0-d6f674c61e08', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Envelope ID'),
('b57f94b1-662c-45bd-a9f7-b90e2324e0b4', 'nf_team', 'Textbox', 'Enter NF Team', 0, '2025-01-08 10:58:09.944102', '2025-01-08 10:58:09.944102', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'NF Team'),
('ba8ce2f0-c7e2-4f75-aea6-14b0739802d4', 'folder_description', 'Textbox', 'Enter Folder description', 0, '2025-01-08 11:15:12.135832', '2025-01-08 11:15:12.135832', NULL, 1, 0, '48369449-f29e-4ae9-9fc4-31b00d4096b2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder description'),
('c2d40d77-870d-4c33-adb1-6ae3c7011c8f', 'examiner_status', 'Textbox', 'Enter Examiner Status', 0, '2025-01-08 11:09:08.368000', '2025-01-08 11:09:08.368000', NULL, 1, 0, 'c6c9cd61-8aae-479a-a18e-2798cb259481', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Examiner Status'),
('c7676064-aaa6-474f-8aef-f1fc267eb674', 'claim', 'Textbox', 'Enter Claim', 0, '2025-01-08 10:58:09.933978', '2025-01-08 10:58:09.933978', NULL, 1, 0, '9903eca8-6ee4-4bd0-8fe5-552ce2e089c2', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Claim'),
('c86f314a-43dd-400b-ba29-48e39566a273', 'document_type', 'Textbox', 'Enter Document type', 0, '2025-01-08 11:22:50.323912', '2025-01-08 11:22:50.323912', NULL, 1, 0, '46d19512-704d-45ce-aed0-d6f674c61e08', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Document type'),
('d0335dd1-a9c5-43df-a0ff-3d0031097afa', 'folder_type', 'Textbox', 'Enter Folder type', 0, '2025-01-08 11:02:17.734592', '2025-01-08 11:02:17.734592', NULL, 1, 0, '236501de-0610-4b64-a290-e757be257e46', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder type'),
('d27bce8a-1c82-4d49-a740-e0bbcebd1e0e', 'folder_type', 'Textbox', 'Enter Folder type', 0, '2025-01-08 11:17:55.023309', '2025-01-08 11:17:55.023309', NULL, 1, 0, '2f9258c5-ef75-4296-8784-b920f6c990be', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder type'),
('d96c6262-c0bd-4540-9934-70bba10f6bab', 'received_date', 'Datetime', 'Enter Received Date', 0, '2025-01-08 11:27:10.412596', '2025-01-08 11:27:10.412596', NULL, 1, 0, '10537864-0458-4de4-a171-2b2fcd63e1eb', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Received Date'),
('e8ab46d9-6e1e-4f13-b739-a7a4a32eb37a', 'document_date', 'Datetime', 'Enter Document Date', 0, '2025-01-08 11:27:10.410412', '2025-01-08 11:27:10.410412', NULL, 1, 0, '10537864-0458-4de4-a171-2b2fcd63e1eb', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Document Date'),
('ea162a4a-8ec0-4dcb-89dc-40e6ba2aacb6', 'folder_description', 'Textbox', 'Enter Folder description', 0, '2025-01-08 11:04:12.414687', '2025-01-08 11:04:12.414687', NULL, 1, 0, 'dbcf92f0-2041-4e95-85f3-c3121c65141a', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Folder description'),
('ebfad74a-0da9-4029-903f-3f411b5d3cc4', 'envelope_id', 'Textbox', 'Enter Envelope ID', 0, '2025-01-08 11:27:10.418809', '2025-01-08 11:27:10.418809', NULL, 1, 0, '10537864-0458-4de4-a171-2b2fcd63e1eb', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Envelope ID'),
('faa69d11-c03f-40e8-99fb-6654642ad37a', 'received_date', 'Datetime', 'Enter Received Date', 0, '2025-01-08 11:22:50.322471', '2025-01-08 11:22:50.322471', NULL, 1, 0, '46d19512-704d-45ce-aed0-d6f674c61e08', '895ae8a3-2d53-4192-b913-e27ca31399b1', NULL, NULL, 'Received Date');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `tbl_folder_properties`
--
ALTER TABLE `tbl_folder_properties`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_377f452a1290ff5fff0c505cc27` (`entitySettingId`),
  ADD KEY `FK_40b94f6f0c11ac88a80185786a8` (`createdById`),
  ADD KEY `FK_840e8aa6e239a0938c103643efe` (`updatedById`),
  ADD KEY `FK_2b8b4516066c399755448cf85a3` (`deletedById`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `tbl_folder_properties`
--
ALTER TABLE `tbl_folder_properties`
  ADD CONSTRAINT `FK_2b8b4516066c399755448cf85a3` FOREIGN KEY (`deletedById`) REFERENCES `tbl_account` (`id`),
  ADD CONSTRAINT `FK_377f452a1290ff5fff0c505cc27` FOREIGN KEY (`entitySettingId`) REFERENCES `tbl_entity` (`id`),
  ADD CONSTRAINT `FK_40b94f6f0c11ac88a80185786a8` FOREIGN KEY (`createdById`) REFERENCES `tbl_account` (`id`),
  ADD CONSTRAINT `FK_840e8aa6e239a0938c103643efe` FOREIGN KEY (`updatedById`) REFERENCES `tbl_account` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
