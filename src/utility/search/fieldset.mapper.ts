export const FieldSetMapper = (fieldset: string) => {
  let fields = {}
  if(fieldset) fields = fieldset.split(',').reduce((acc, field)=>{ acc[field] = true; return acc }, {});
  return fields;
};
