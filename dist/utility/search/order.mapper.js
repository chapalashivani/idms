"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderMapper = void 0;
let _ = require('lodash');
const OrderMapper = (search_order) => {
    let { sort_by, sort_order } = search_order;
    let order_by = sort_by ? sort_by : "id";
    let sorted = sort_order ? sort_order : "DESC";
    let order = {};
    let sortProps = order_by.split(',');
    if (sortProps) {
        sortProps.forEach(p => {
            let data = {};
            _.set(data, p, sorted);
            order = { ...order, ...data };
        });
    }
    else {
        order = { [order_by]: sorted };
    }
    return order;
};
exports.OrderMapper = OrderMapper;
//# sourceMappingURL=order.mapper.js.map