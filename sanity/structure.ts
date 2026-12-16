import type {StructureResolver} from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Celeste')
    .items([
      S.listItem().title('Site settings').id('settings').child(S.document().schemaType('settings').documentId('siteSettings')),
      S.divider(),
      S.documentTypeListItem('collection').title('Collections'),
      S.listItem()
        .title('Products by collection')
        .child(
          S.documentTypeList('collection')
            .title('Pick a collection')
            .child((id) =>
              S.documentList()
                .title('Products')
                .filter('_type == "product" && collection._ref == $id')
                .params({id})
                .defaultOrdering([{field: 'sortOrder', direction: 'asc'}]),
            ),
        ),
      S.documentTypeListItem('product').title('All products'),
    ])
