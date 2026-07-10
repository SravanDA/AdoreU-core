import { getSalesListAction } from "../src/domains/revenue/actions/sales-list.actions";

async function main() {
  const result = await getSalesListAction({});
  if (result.success) {
    console.log("Success! Items count:", result.data.items.length);
    if (result.data.items.length > 0) {
       console.log("First item:", result.data.items[0]);
    }
  } else {
    console.log("Error:", result.error);
  }
  process.exit(0);
}
main();
