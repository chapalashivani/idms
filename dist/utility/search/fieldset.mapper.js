"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FieldSetMapper = void 0;
const FieldSetMapper = (fieldset) => {
    let fields = {};
    if (fieldset)
        fields = fieldset.split(',').reduce((acc, field) => { acc[field] = true; return acc; }, {});
    return fields;
};
exports.FieldSetMapper = FieldSetMapper;
//# sourceMappingURL=fieldset.mapper.js.map