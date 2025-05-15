DELIMITER //
CREATE DEFINER=`root`@`localhost` TRIGGER `file_processing_code` BEFORE INSERT ON `tbl_file_processing_info` FOR EACH ROW BEGIN
    DECLARE last_code VARCHAR(10);
    DECLARE code_prefix VARCHAR(3);
    SET code_prefix = 'IDM';
    SELECT MAX(file_processing_code) INTO last_code FROM tbl_file_processing_info WHERE file_processing_code LIKE CONCAT(code_prefix, '%');
    IF last_code IS NULL THEN
        SET NEW.file_processing_code = CONCAT(code_prefix, '00001');
    ELSE
        SET NEW.file_processing_code = CONCAT(code_prefix, LPAD(SUBSTRING(last_code, LENGTH(code_prefix) + 1) + 1, 5, '0'));
    END IF;
END
//
DELIMITER ;