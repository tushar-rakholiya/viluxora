-- OrderItem.productId nullable so products used in past orders can be deleted (snapshot fields remain).
-- If this fails on Railway, run: npx prisma db push

ALTER TABLE `OrderItem` MODIFY `productId` VARCHAR(191) NULL;
