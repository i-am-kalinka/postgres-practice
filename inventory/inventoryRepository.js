/*
Repository => SQL & Database Access
    - How do we retrieve or modify persistent data?
*/


export async function deductStock(client, warehouseId, quantity) {

    const result = await client.query(`
        UPDATE warehouse_inventory
        SET stock_quantity = stock_quantity - $2
        WHERE warehouse_id = $1
            AND stock_quantity >= $2
        RETURNING *
    `, [warehouseId, quantity]);

    return result.rows[0] ?? null;
}


export async function findWarehouseById(client, warehouseId) {

    const result = await client.query(`
        SELECT *
        FROM warehouse_inventory
        WHERE warehouse_id = $1
    `, [warehouseId]);

    return result.rows[0] ?? null;
}


export async function addStock(client, warehouseId, quantity) {

    const result = await client.query(`
        UPDATE warehouse_inventory
        SET stock_quantity = stock_quantity + $2
        WHERE warehouse_id = $1
        RETURNING *
    `, [warehouseId, quantity]);
    
    return result.rows[0] ?? null;
}
