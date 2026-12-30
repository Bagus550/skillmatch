FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev gcc curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Heavy packages in a separate layer for better cache reuse
RUN pip install --no-cache-dir --timeout 300 --retries 5 \
    numpy scipy scikit-learn pandas openpyxl "psycopg[binary]" psycopg2-binary

# Install the rest
RUN pip install --no-cache-dir --timeout 300 --retries 5 -r requirements.txt

COPY . .

RUN chmod +x entrypoint.sh

EXPOSE 8000

CMD ["sh", "entrypoint.sh"]
