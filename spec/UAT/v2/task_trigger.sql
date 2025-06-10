DELIMITER //
CREATE DEFINER=`root`@`localhost` TRIGGER `task_code`
BEFORE INSERT ON `tbl_task`
FOR EACH ROW
BEGIN
  DECLARE last_code INT DEFAULT 0;
  DECLARE new_code VARCHAR(10);

  -- Get the numeric part of the highest task_id
  SELECT CAST(SUBSTRING(task_id, 2) AS UNSIGNED)
  INTO last_code
  FROM tbl_task
  WHERE task_id IS NOT NULL
  ORDER BY last_code DESC
  LIMIT 1;

  -- Generate new task_id with 'T' prefix and padded number
  SET new_code = CONCAT('T', LPAD(last_code + 1, 7, '0'));
  SET NEW.task_id = new_code;
END
//
DELIMITER ;