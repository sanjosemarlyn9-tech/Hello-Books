FROM python:3.12-slim

RUN apt-get update && apt-get install -y gnucobol \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY order_processor.cob .
RUN cobc -x -o order_processor order_processor.cob

COPY api.py .

EXPOSE 8000

CMD ["python", "api.py"]
