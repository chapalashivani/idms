DELIMITER //
CREATE DEFINER=`root`@`localhost` TRIGGER `task_code` BEFORE INSERT ON `tbl_task` FOR EACH ROW BEGIN
DECLARE last_code VARCHAR(10);
 
-- Get the highest current task_id (convert to number)
SELECT CAST(task_id AS UNSIGNED) INTO last_code  
FROM tbl_task  
ORDER BY task_id DESC  
LIMIT 1;
 
-- If no existing task_id, start from 1000001
IF last_code IS NULL THEN  
SET NEW.task_id = 'T0000001';
ELSE  
-- Increment the last task_id and pad with leading zeros
SET NEW.task_id = LPAD(last_code + 1, 7, '0');
END IF;
END
//
DELIMITER ;