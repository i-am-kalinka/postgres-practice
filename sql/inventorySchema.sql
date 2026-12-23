CREATE TABLE warehouse_inventory (
    warehouse_id INTEGER PRIMARY KEY,
    warehouse_name TEXT NOT NULL,
    stock_quantity INTEGER NOT NULL
        CHECK (stock_quantity >= 0)
);

/*
psql -h localhost -p 5432 -U postgres -d practice_test_db -v ON_ERROR_STOP=1 -f sql/inventorySchema.sql
*/

/*
\i 'C:/Users/Nikita/postgres-practice/sql/inventorySchema.sql'
*/