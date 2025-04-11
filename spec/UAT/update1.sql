--  Auto-generated SQL script #202504091438
INSERT INTO idms_backend.tbl_permission (id,permission_name,permission_description)
	VALUES ('35d2ce1b-1522-11f0-b29f-70cd0d7eaa27','view_redact','View Temp');
--  Auto-generated SQL script #202504091444
INSERT INTO idms_backend.tbl_role_permissions (role_id,permission_id)
	VALUES ('8c1797fe-f373-11ef-ad74-70cd0d7eaa27','35d2ce1b-1522-11f0-b29f-70cd0d7eaa27');
    --  Auto-generated SQL script #202504091549
UPDATE idms_backend.tbl_permission
	SET permission_group='Documents'
	WHERE id='35d2ce1b-1522-11f0-b29f-70cd0d7eaa27';

