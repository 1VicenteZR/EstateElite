#!/bin/sh
# Prometheus no expande variables de entorno: se genera la configuración final al arrancar.
set -e
sed -e "s#__APP_HOST__#${APP_HOST}#g" -e "s#__METRICS_TOKEN__#${METRICS_TOKEN}#g" \
  /etc/prometheus/prometheus.tmpl.yml > /prometheus/prometheus.yml
exec /bin/prometheus \
  --config.file=/prometheus/prometheus.yml \
  --storage.tsdb.path=/prometheus \
  --storage.tsdb.retention.time=30d \
  --web.enable-lifecycle
