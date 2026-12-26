# Sourced (not executed) by the mysql image entrypoint, so docker_process_sql runs this as root.
# Only on first start, when the data volume is empty. Values come from docker-compose.yaml.
docker_process_sql --database=mysql <<-EOSQL
	CREATE DATABASE IF NOT EXISTS \`${NOTIFICATION_DB_NAME}\`;
	CREATE USER IF NOT EXISTS '${NOTIFICATION_DB_USER}'@'%' IDENTIFIED BY '${NOTIFICATION_DB_PASSWORD}';
	GRANT ALL PRIVILEGES ON \`${NOTIFICATION_DB_NAME}\`.* TO '${NOTIFICATION_DB_USER}'@'%';
EOSQL
