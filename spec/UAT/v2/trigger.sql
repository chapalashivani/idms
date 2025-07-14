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


DELIMITER //
CREATE DEFINER=`root`@`localhost` TRIGGER `task_id` BEFORE INSERT ON `tbl_task` FOR EACH ROW BEGIN
    DECLARE last_code VARCHAR(10);
    DECLARE code_prefix VARCHAR(3);
    SET code_prefix = 'T';
    SELECT MAX(task_id) INTO last_code FROM tbl_task WHERE task_id LIKE CONCAT(code_prefix, '%');
    IF last_code IS NULL THEN
        SET NEW.task_id = CONCAT(code_prefix, '0000001');
    ELSE
        SET NEW.task_id = CONCAT(code_prefix, LPAD(SUBSTRING(last_code, LENGTH(code_prefix) + 1) + 1, 7, '0'));
    END IF;
END;
//
DELIMITER ;







DELIMITER //
CREATE DEFINER=`root`@`localhost` TRIGGER `notification_code` BEFORE INSERT ON `tbl_notification` FOR EACH ROW BEGIN
  DECLARE last_code INT DEFAULT 1000000;

  -- Get the last code for this user from tbl_notification
  SELECT CAST(code AS UNSIGNED)
  INTO last_code
  FROM tbl_notification
  WHERE userId = NEW.userId AND code IS NOT NULL
  ORDER BY CAST(code AS UNSIGNED) DESC
  LIMIT 1;

  -- Set new code incremented from last_code
  SET NEW.code = LPAD(last_code + 1, 7, '0');
END;
//
DELIMITER ;


DELIMITER //
CREATE DEFINER=`root`@`localhost` TRIGGER `mail_processing_code` BEFORE INSERT ON `tbl_mail_info` FOR EACH ROW BEGIN
    DECLARE last_code VARCHAR(10);
    DECLARE code_prefix VARCHAR(3);
    SET code_prefix = 'IDM';
    SELECT MAX(mail_processing_code) INTO last_code FROM tbl_mail_info WHERE mail_processing_code LIKE CONCAT(code_prefix, '%');
    IF last_code IS NULL THEN
        SET NEW.mail_processing_code = CONCAT(code_prefix, '00001');
    ELSE
        SET NEW.mail_processing_code = CONCAT(code_prefix, LPAD(SUBSTRING(last_code, LENGTH(code_prefix) + 1) + 1, 5, '0'));
    END IF;
END
//
DELIMITER ;