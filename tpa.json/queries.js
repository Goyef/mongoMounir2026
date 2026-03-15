1.1.1 
use fraudshield_banking

Resultat :  switched to db fraudshield_banking

Crée la base si elle n'existe pas déjà et s'y connecte si elle existe déjà.

1.1.2 
Voir screenshots 

1.1.3 
db.createCollection("transactions")

crée la collection transactions dans la base fraudshield_banking

1.2.1 
db.transactions.find().limit(5)

Affiche les 5 premières transactions de la collection transactions, il  y a des champs yes / no à la place de tre=ue / false classique

1.2.2 
db.transactions.updateMany(
  {},
  [
  {
    $set : {
      Is_International_Transaction : { $eq: ["$Is_International_Transaction", "Yes"] }, //utilisation de l'opérateur d'agrégation $eq pour 
      // comparer la valeur du champ avec "Yes" et retourner true ou false en conséquence
      Is_New_Merchant : { $eq: ["$Is_New_Merchant", "Yes"] }, 
      Unusual_Time_Transaction : { $eq: ["$Unusual_Time_Transaction", "Yes"] } 
    }
  }
  ]
)

Mise à jour de tous les documents de la collection transactions pour convertir les champs Is_International_Transaction, Is_New_Merchant et Unusual_Time_Transaction de "Yes"/"No" en true/false.

2.1.1

db.transactions.find({Fraud_Label : 'Normal'}).count()
db.transactions.find().count()

((db.transactions.find({Fraud_Label : 'Normal'}).count() / db.transactions.find().count()) * 100);

Environ : 95,15 %
100 - 95,15 = 4,85 % de transactions frauduleuses

Utilisation du count() pour compter le nombre de transactions normales et le nombre total de transactions, puis calcul du pourcentage de transactions normales par rapport au total.

2.1.2
db.transactions.find().sort({"Transaction_Amount (in Million)" : -1}).limit(1)

Utilisation du sort pour trier les transactions par montant décroissant et limit pour n'afficher que la première transaction, qui est la plus élevée.

2.1.3
db.transactions.aggregate([ //utilisation de l'agrégation pour regrouper les transactions par Customer_ID et compter le nombre de transactions pour chaque client
  {
    $match: {
      Customer_ID: { $exists: true }
    }
  },
  {
    $group: {
      _id: "$Customer_ID",
      numberOfTransactions: { $sum: 1 }
    }
  },
  {
    $sort: {
      numberOfTransactions: -1
    }
  },
  {
    $limit: 10
  },
])
Utilisation d'une aggrégation pour regrouper les transactions par Customer_ID, compter le nombre de transactions pour chaque client, 
trier les clients par nombre de transactions décroissant et limiter l'affichage aux 10 clients les plus actifs.

2.2.1
db.transactions.find({
  'Transaction_Amount (in Million)': { $gt: 5 },
  Is_International_Transaction: true,
  Card_Type: 'Credit',
  Previous_Fraud_Count: { $gt: 0 }
}).count();

db.transactions.find({
  'Transaction_Amount (in Million)': { $gt: 5 },
  Is_International_Transaction: true,
  Card_Type: 'Credit',
  Previous_Fraud_Count: { $gt: 0 }
  Fraud_Label: { $ne: 'Normal' }
}).count();

Utilisation de commande pour montrer la différence entre le nombre de transactions qui répondent à des critères de
risque élevés et le nombre de transactions qui répondent à ces critères et sont également étiquetées comme frauduleuses.

2.2.2

db.transactions.find({
  Unusual_Time_Transaction: true,
  Distance_From_Home: { $gt: 0 },
}).count();

db.transactions.find({
  Unusual_Time_Transaction: true,
  Distance_From_Home: { $gt: 0 },
  Fraud_Label: { $ne: 'Normal' }
}).count();

Utilisation de commande pour montrer la différence entre le nombre de transactions qui ont lieu à des heures inhabituelles et à une distance de domicile, 
et le nombre de ces transactions qui sont également étiquetées comme frauduleuses.

2.2.3
db.transactions.find(
  {
    Merchant_Category: { $in: ['Electronics', 'Jewelry', 'Luxury Goods'] }
  },
  {
    _id: 0,
    Transaction_ID: 1,
    'Transaction_Amount (in Million)': 1,
    Merchant_Category: 1,
    Fraud_Label: 1
  }
)

Affiche les transactions dans les catégories Electronics, Jewelry et Luxury Goods, en montrant uniquement les champs Transaction_ID, 
Transaction_Amount (in Million), Merchant_Category et Fraud_Label.

2.3.1
db.transactions.find({
    Customer_ID: 12345,
    Transaction_Date: {$gte : ISODate('2025-01-15T00:00:00.000Z'), $lte : ISODate('2025-02-15T00:00:00.000Z')}
})

db.transactions.updateOne(
  {
    Customer_ID: 12345,
    Transaction_Date: {
      $gte: ISODate('2025-01-15T00:00:00.000Z'),
      $lt: ISODate('2025-02-16T00:00:00.000Z')
    }
  },
  {
    $set: {
      Fraud_Label: 'Normal'
    }
  }
)

Met à jour la transaction du client 12345 qui a eu lieu  le 15 janvier 2025 pour qu'elle soit étiquetée comme normale.

2.3.2

db.transactions.updateMany(
  {},
  {
    $set: { risk_level: 'LOW' }
  }
)
db.transactions.updateMany(
  {
    $or: [
      { 'Transaction_Amount (in Million)': { $gt: 5 } },
      { Is_International_Transaction: true },
      { Failed_Transaction_Count: { $gt: 3 } }
    ]
  },
  {
    $set: { risk_level: 'MEDIUM' }
  }
)
db.transactions.updateMany(
  {
    $or: [
      { 'Transaction_Amount (in Million)': { $gt: 10 } },
      { Previous_Fraud_Count: { $gt: 2 } },
      { Distance_From_Home: { $gt: 500 } }
    ]
  },
  {
    $set: { risk_level: 'HIGH' }
  }
)

Ajout d'un champ risk_level à toutes les transactions, avec une valeur de LOW par défaut, 
puis mise à jour de ce champ en fonction de critères de risque pour catégoriser les transactions en LOW, MEDIUM ou HIGH.
Utilisation du or pour appliquer les mises à jour aux transactions qui répondent à au moins un des critères de risque définis pour chaque niveau.

2.3.3
db.transactions.updateMany(
  {
    Transaction_Date: { $lt: ISODate('2024-03-10T00:00:00.000Z') }
  },
  {
    $set: { IP_Address: 'ANONYMIZED' }
  }
)

Pas de transactions avec une date antérieure au 10 mars 2024, donc aucune mise à jour n'a été effectuée.

2.4.1

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: { $ne: "Normal" },
      Failed_Transaction_Count: { $gte: 2 }
    }
  },
  {
    $out: "archive_transactions"
  }
])



db.archive_transactions.find({
  $or: [
    { Fraud_Label: "Normal" },
    { Failed_Transaction_Count: { $lt: 2 } }
  ]
}).count()

db.transactions.deleteMany({
  Fraud_Label: { $ne: "Normal" },
  Failed_Transaction_Count: { $gte: 2 }
})

db.transactions.find().count()

Utilisation d'une agrégation pour filtrer les transactions qui sont considérées comme à risque élevé (non normales et avec au moins 2 échecs), 
puis utilisation de out pour créer une nouvelle collection archive_transactions avec ces transactions, vérification que les transactions à risque élevé ont été correctement archivées,
suppression des transactions à risque élevé de la collection transactions, et vérification que la collection transactions ne contient plus que les transactions normales ou à faible risque.

3.1.1

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud"
    }
  },
  {
    $group: {
      _id: {
          $substr: ["$Transaction_Time", 0, 2]
      },
      fraudCount: { $sum: 1 }
    }
  },
  {
    $sort: {
      fraudCount: -1
    }
  },
  {
    $project: {
      _id: 0,
      hour: "$_id",
      fraudCount: 1
    }
  },
])

Utilisation du substring pour extraire l'heure de la transaction, puis regroupement par heure pour compter le nombre de fraudes par heure, 
tri des résultats par nombre de fraudes décroissant et projection pour afficher uniquement l'heure et le nombre de fraudes liées.

3.1.2

db.transactions.aggregate([
  {
    $group: {
      _id: {
        Customer_ID: "$Customer_ID",
        date: "$Transaction_Date"

      },
      transactionsPerDay: { $sum: 1 },
      hasFraud: {
        $max: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $match: {
      transactionsPerDay: { $gt: 10 },
      hasFraud: 1
    }
  },
  {
    $group: {
      _id: "$_id.Customer_ID",
      totalTransactions: { $sum: "$transactionsPerDay" }
    }
  },
  {
    $project: {
      _id: 0,
      Customer_ID: "$_id",
      totalTransactions: 1
    }
  },
])
Plusieurs étapes d'agrégation pour identifier les clients qui ont effectué plus de 10 transactions en une journée et qui ont au moins une transaction frauduleuse ce jour-là,
en regroupant d'abord par client et date pour compter les transactions par jour, puis en filtrant pour ne garder que les jours avec plus de 10 transactions et au moins une fraude, 
en regroupant à nouveau par client pour compter le total de transactions sur ces jours, et en projetant pour afficher uniquement le Customer_ID et le total de transactions.

3.2.1

db.transactions.aggregate([
  {
    $group: {
      _id: "$Transaction_Location",
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      
      }
  },
  {
    $sort: {
      fraudCount: -1,
      totalTransactions: -1
    }
  },
 {
    $project: {
      _id: 0,
      location: "$_id",
      totalTransactions: 1,
      fraudCount: 1,
      fraudRateInPercent: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$fraudCount", "$totalTransactions"] },
                    100
                  ]
                },
                2
              ]
      }
    }
  },
    {
    $limit: 5
  }, 
])

Agrégation pour regrouper les transactions par lieu, compter le nombre total de transactions et le nombre de fraudes pour chaque lieu,
 trier les résultats par nombre de fraudes décroissant et total de transactions décroissant, 
projet pour calculer le taux de fraude en pourcentage et afficher le lieu, le nombre total de transactions, le nombre de fraudes et le taux de fraude,
 et limiter l'affichage aux 5 lieux les plus frauduleux.
3.2.2
db.transactions.aggregate([
  {
    $match : {
       $expr: {
    $ne: ["$Customer_Home_Location", "$Transaction_Location"]
  },
      Distance_From_Home : { $gte : 200}
    }
  },
    {
    $group: {
			_id : "$id",
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      
      }
  },
  {
    $project: {    
      fraudRate: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$fraudCount", "$totalTransactions"] },
                    100
                  ]
                },
                1
              ]
      }
    }
  }
])
Agrégation pour filtrer les transactions où le lieu de transaction est différent du lieu de résidence du client et où la distance est supérieure ou égale à 200 km,
regrouper par transaction pour compter le nombre total de transactions et le nombre de fraudes, puis projet pour calculer le taux de fraude en pourcentage.
3.3.1

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud"
    }
  },
  {
    $group: {
      _id: "$Merchant_ID",
      montantTotal: {
        $sum: "$Transaction_Amount (in Million)"
      },
      fraudCount: { $sum: 1 }, 
      avgMontant: {
        $avg: "$Transaction_Amount (in Million)"
      }
    }
  },
  {
    $sort: {
      montantTotal: -1,
      fraudCount: -1
    }
  },
  {
    $limit: 10
  },
  {
    $project: {
      _id: 0,
      MerchantID: "$_id",
      montantTotal: 1,
      fraudCount: 1,
      avgMontant: 1  
    }
  }
])
Agrégation pour filtrer les transactions frauduleuses, regrouper par Merchant_ID pour calculer le montant total des fraudes, 
le nombre de fraudes et le montant moyen des fraudes pour chaque marchand, trier les résultats par montant total décroissant et nombre de fraudes décroissant, 
limiter l'affichage aux 10 marchands les plus frauduleux, et projet pour afficher le MerchantID, le montant total des fraudes, le nombre de fraudes et le montant moyen des fraudes.

3.3.2
db.transactions.aggregate([ 
  {
    $match: {
      Card_Type: { $in: ["Credit", "Debit"] } 
    }
  },
  {
    $group: { 
      _id: {
        category: "$Merchant_Category",
        cardType: "$Card_Type"
      },
      transactionCount: { $sum: 1 }
    }
  },
  { 
    $group: {
      _id: "$_id.category",
      creditCount: {
        $sum: {
          $cond: [{ $eq: ["$_id.cardType", "Credit"] }, "$transactionCount", 0]
        }
      },
      debitCount: {
        $sum: {
          $cond: [{ $eq: ["$_id.cardType", "Debit"] }, "$transactionCount", 0]
        }
      }
    }
  },{
    $sort: { Credit_Debit_Ratio: -1 }
  },
  {
    $project: {
      Merchant_Category: "$_id",
      creditCount: 1,
      debitCount: 1,
      Credit_Debit_Ratio: {
        $divide: ["$creditCount", "$debitCount"]        
      },
      _id: 0
    }
  },
]);

Aggrégation pour filtrer les transactions avec des cartes de crédit ou de débit, regrouper par catégorie de marchand et type de carte pour compter le nombre de transactions
, regrouper à nouveau par catégorie de marchand pour calculer le nombre total de transactions par type de carte, trier les résultats par ratio crédit/débit décroissant,
et projet pour afficher la catégorie de marchand, le nombre de transactions par type de carte et le ratio crédit/débit.

3.4.1
db.transactions.aggregate([
  {
    $match: {
      $expr: {
        $gt: [
          "$Transaction_Amount (in Million)",
          { $multiply: ["$Avg_Transaction_Amount (in Million)", 3] }
        ]
      }
    }
  },
  {
    $group: {
      _id: null,
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      totalTransactions: 1,
      fraudCount: 1,
      fraudRate: {
        $round: [
          {
            $multiply: [
              { $divide: ["$fraudCount", "$totalTransactions"] },
              100
            ]
          },
          2
        ]
      }
    }
  }
])

Agrégation pour filtrer les transactions dont le montant est supérieur à 3 fois le montant moyen des transactions du client,regrouper pour compter le nombre total 
de transactions et le nombre de fraudes parmi ces transactions,
et projet pour calculer le taux de fraude en pourcentage et afficher le nombre total de transactions, le nombre de fraudes et le taux de fraude.
3.4.2
db.transactions.aggregate([
  {
    $match: {
      Is_New_Merchant: true,
      Is_International_Transaction: true
    }
  },
  {
    $group: {
      _id: null,
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      totalTransactions: 1,
      fraudCount: 1,
      fraudRate: {
        $round: [
          {
            $multiply: [
              { $divide: ["$fraudCount", "$totalTransactions"] },
              100
            ]
          },
          2
        ]
      }
    }
  }
])
Agrégation pour filtrer les transactions qui sont à la fois avec un nouveau marchand et internationales, 
regrouper pour compter le nombre total de transactions et le nombre de fraudes parmi ces transactions,
et projet pour calculer le taux de fraude en pourcentage et afficher le nombre total de transactions, le nombre de fraudes et le taux de fraude.
3.4.3
db.transactions.aggregate([
  {
    $match: {
      $expr: {
        $gte: [
          {
            $add: [ //utilisation du add pour compter le nombre de critères de risque auxquels chaque transaction répond
              { $cond: { if: { $gt: ['$Transaction_Amount (in Million)', { $multiply: ['$Avg_Transaction_Amount (in Million)', 2] }] }, then: 1, else: 0 } },
              { $cond: { if: { $eq: ["$Unusual_Time_Transaction", true] }, then: 1, else: 0 } },
              { $cond: { if: { $eq: ["$Is_New_Merchant", true] }, then: 1, else: 0 } },
              { $cond: { if: { $eq: ["$Is_International_Transaction", true] }, then: 1, else: 0 } },
              { $cond: { if: { $gt: ["$Distance_From_Home", 100] }, then: 1, else: 0 } },
              { $cond: { if: { $gt: ["$Daily_Transaction_Count", 10] }, then: 1, else: 0 } }
            ]
          },
          3
        ]
      }
    }
  },
  {
    $group: {
      _id: null,
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      totalTransactions: 1,
      fraudCount: 1,
      fraudRate: {
        $round: [
          {
            $multiply: [
              { $divide: ["$fraudCount", "$totalTransactions"] },
              100
            ]
          },
          2
        ]
      }
    }
  }
])
Aggrégation pour filtrer les transactions qui répondent à au moins 3 des critères de risque suivants : montant supérieur à 2 fois le montant moyen du client,
heure inhabituelle, nouveau marchand, transaction internationale, distance de domicile supérieure à 100 km, plus de 10 transactions dans la journée,
regrouper pour compter le nombre total de transactions et le nombre de fraudes parmi ces transactions,
et projet pour calculer le taux de fraude en pourcentage et afficher le nombre total de transactions, le nombre de fraudes et le taux de fraude.
4.1.2

db.transactions.find({ 
Fraud_Label: "Fraud", 
Unusual_Time_Transaction: true 
}).explain("executionStats")

db.transactions.find({ 
Fraud_Label: "Fraud", 
risk_level: "HIGH" 
}).explain("executionStats")

db.transactions.find({ 
Fraud_Label: "Fraud", 
"Transaction_Amount (in Million)": {
  $gt : 5
} 
}).explain("executionStats")

Utilisation du explain("executionStats") pour analyser les performances des requêtes de recherche de transactions frauduleuses basées sur différents critères de risque.

4.2.2
db.transactions.createIndex(
  {
    Customer_ID: 1,
    Transaction_Date : -1,
    "TransactionAmount (in Million)" : 1
  }
)
Création d'un index composé sur les champs Customer_ID, Transaction_Date et Transaction_Amount (in Million) pour améliorer les performances 
des requêtes qui filtrent par client, date et montant de transaction.

4.2.3
db.transactions.createIndex(
  {
    Transaction_Location: 1,
    Merchant_Category : 1
  }
)
Création d'un index composé sur les champs Transaction_Location et Merchant_Category 
pour améliorer les performances des requêtes qui filtrent par lieu de transaction et catégorie de marchand.
4.2.4
db.transactions.createIndex(
  { IP_Address: 1 },
  { unique: true }
)

Création d'un index unique sur le champ IP_Address pour garantir que chaque adresse IP n'apparaît qu'une seule fois dans la collection.

 Index build failed: 9f742595-42a5-4edf-b80e-39a30fadc34c: Collection fraudshield_banking.transactions ( 9475f58b-2cd4-4208-9f8d-b4fd08a362b8 ) :: caused by :: E11000 duplicate key error collection: fraudshield_banking.transactions index: IP_Address_1 dup key: { IP_Address: null }
 mais noramlement E11000 

4.3.1

db.transactions.createIndex(
  {
    Customer_ID: 1,
    Transaction_Date: -1,
    "Transaction_Amount (in Million)": -1
  },
  {
    partialFilterExpression: {
      $and: [
        { Fraud_Label: "Fraud" },
        { "Transaction_Amount (in Million)": { $gt: 1 } }
      ]
    },
    name: "idx_high_value_fraud"
  }
)
Création d'un index partiel sur les champs Customer_ID, Transaction_Date et Transaction_Amount (in Million)
 pour les transactions qui sont étiquetées comme frauduleuses et dont le montant est supérieur à 1 million, 
 afin d'améliorer les performances des requêtes ciblant ce sous-ensemble de données.

4.3.2
db.transactions.createIndex(
  {Previous_Fraud_Count : -1},
  {
    sparse : true
  }
)
Création d'un index sparse sur le champ Previous_Fraud_Count pour améliorer les performances des requêtes qui filtrent par ce champ,
tout en économisant de l'espace de stockage en n'indexant que les documents qui ont une valeur pour ce champ.
4.3.3
db.users.stats().indexSizes
db.transactions.aggregate([
  { $indexStats: {} }
])
Utilisation de la commande stats() pour obtenir des informations sur la taille des index de la collection users, 
et utilisation de l'opérateur d'agrégation $indexStats pour obtenir des statistiques détaillées sur les 
index de la collection transactions, afin d'analyser l'utilisation et les performances des index créés.

4.4.1
db.transactions.find( 
  { Customer_ID: 84394 }, 
  { Customer_ID: 1, "Transaction_Amount (in Million)": 1, Transaction_Date: 1, _id: 0 } ).explain("executionStats")

Utilisation de la commande explain("executionStats") pour analyser les performances d'une requête qui recherche les transactions
d'un client spécifique,en affichant uniquement les champs Customer_ID, Transaction_Amount (in Million) et Transaction_Date.

  5.1.1
  db.transactions.aggregate([
  {
    $group: {
      _id: "$Card_Type",
      montantTotal: { 
        $sum: "$Transaction_Amount (in Million)" 
      },
      montantMoyen: { 
        $avg: "$Transaction_Amount (in Million)" 
      },
      nombreTransactions: { 
        $sum: 1 
      }
    }
  },
  {
    $sort: { 
      montantTotal: -1 
    }
  },{
    $project : {
      _id : 0,
      CardType : "$_id",
      MontantTotalenMillion : "$montantTotal",
      MontantMoyenenMillion : "$montantMoyen",
      NombreDeTransaction : "$nombreTransactions"
    }
  }
])

Agrégation pour regrouper les transactions par type de carte, calculer le montant total des transactions, 
le montant moyen des transactions et le nombre de transactions pour chaque type de carte, trier les résultats 
par montant total décroissant, et projet pour afficher le type de carte, le montant total en million, le montant moyen en million et le nombre de transactions.


5.1.2 
Changement dues au manque de données correcte
db.transactions.aggregate([
  {
    $group: {
      _id: "$Merchant_Category",
      nombreTransactions: { 
        $sum: 1 
      },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      montantTotalFraudes: {
        $sum: {
          $cond: [
            { $eq: ["$Fraud_Label", "Fraud"] },
            "$Transaction_Amount (in Million)",
            0
          ]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      CatégorieMarchand: "$_id",
      NombreDeTransaction: "$nombreTransactions",
      NombreDeFraude: "$fraudCount",
      TauxDeFraudeEnPourcentage: {
        $round: [
          {
            $multiply: [
              {
                $divide: ["$fraudCount", "$nombreTransactions"]
              },
              100
            ]
          },
          1
        ]
      },
      MontantMoyenFraude: {
        $round: [
          {
            $cond: [
              { $eq: ["$fraudCount", 0] },
              0,
              { $divide: ["$montantTotalFraudes", "$fraudCount"] }
            ]
          },
          2
        ]
      }
    }
  },
  {
    $match: {
      TauxDeFraudeEnPourcentage: { $gt: 3 }
    }
  },
  {
    $sort: {
      TauxDeFraudeEnPourcentage: -1
    }
  }
])
//Consigne normalement pour 10% mais j'ai mis 3% pour avoir des résultats avec les données actuelles


Agrégation pour regrouper les transactions par catégorie de marchand, 
calculer le nombre de transactions, le nombre de fraudes et le montant total des fraudes pour chaque catégorie,
projet pour calculer le taux de fraude en pourcentage et le montant moyen des fraudes, filtrer pour ne garder que les catégories avec un taux de fraude supérieur à 3%,
et trier les résultats par taux de fraude décroissant.

5.1.3
db.transactions.aggregate([
  { 
    $group: {
      _id: "$Customer_ID", 
      SoldeEnMillion: { 
        $max: "$Account_Balance (in Million)" 
      }, 
      NombreTransactions: {
        $sum: 1 
      } 
    } 
  },

  { 
    $sort: { 
      SoldeEnMillion: -1 
    } 
  },

    { 
    $project: 
    { _id: 0, 
      Customer_ID: "$_id", 
      SoldeEnMillion: 1, 
      NombreTransactions: 1 
    }
  },
    { 
    $limit: 20 
  }
])
Agrégation pour regrouper les transactions par Customer_ID, calculer le solde maximum du compte en million et le nombre de transactions pour chaque client,
trier les résultats par solde en million décroissant, l
imiter l'affichage aux 20 clients avec le solde le plus élevé, et projet pour afficher le Customer_ID, le solde en million et le nombre de transactions.
5.2.1


db.transactions.aggregate([  
  {
    $group: {
      _id: {
        Année: { $isoWeekYear: "$Transaction_Date" },
        Semaine: { $isoWeek: "$Transaction_Date" }
      },
      Nombre_Transactions: { $sum: 1 },
      Nombre_Fraudes: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      Montant_Total_Fraudes_in_Milion: {
        $sum: {
          $cond: [
            { $eq: ["$Fraud_Label", "Fraud"] },
            "$Transaction_Amount (in Million)",
            0
          ]
        }
      },
      Montant_Moyen_Fraude: {
        $avg: {
          $cond: [
            { $eq: ["$Fraud_Label", "Fraud"] },
            "$Transaction_Amount (in Million)",
            0
          ]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      Année: "$_id.Année",
      Semaine: "$_id.Semaine",
      Nombre_Transactions: 1,
      Nombre_Fraudes: 1,
      Montant_Total_Fraudes_in_Milion: 1,
      Montant_Moyen_Fraude: { $round: ["$Montant_Moyen_Fraude", 2] },
    }
  },
])

Agrégation pour regrouper les transactions par année et semaine en utilisant les opérateurs $isoWeekYear et $isoWeek, 
calculer le nombre de transactions, le nombre de fraudes, le montant total des fraudes en million et le montant moyen des fraudes pour chaque semaine,
et projet pour afficher l'année, la semaine, le nombre de transactions, le nombre de fraudes, 
le montant total des fraudes en million et le montant moyen des fraudes.

5.2.2
Pour avoir des données liées à la question il faut refaire un import de zero du dump csv

db.transactions.aggregate([
  {
    $facet: { //utilisation de facet pour exécuter plusieurs pipelines d'agrégation en parallèle pour les trois groupes de clients basés sur le nombre de fraudes précédentes
      groupe1: [
        { $match: { Previous_Fraud_Count: 0 } },
        {
          $group: {
            _id: null,
            totalTransactions: { $sum: 1 },
            fraudesActuelles: {
              $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
            },
            montantMoyen: { $avg: "$Transaction_Amount (in Million)" }
          }
        },
        {
          $project: {
            _id: 0,
            Groupe: "Groupe 1 : Clients propres (0 fraude)",
            TauxFraudeActuel_enPourcentage: {
              $round: [
                { $multiply: [{ $divide: ["$fraudesActuelles", "$totalTransactions"] }, 100] },
                2
              ]
            },
            MontantMoyenTransactionsEnMillion: { $round: ["$montantMoyen", 2] }
          }
        }
      ],
      
      groupe2: [
        { $match: { Previous_Fraud_Count: { $gte: 1, $lte: 2 } } },
        {
          $group: {
            _id: null,
            totalTransactions: { $sum: 1 },
            fraudesActuelles: {
              $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
            },
            montantMoyen: { $avg: "$Transaction_Amount (in Million)" }
          }
        },
        {
          $project: {
            _id: 0,
            Groupe: "Groupe 2 : Risque modéré (1-2 fraudes)",
            TauxFraudeActuel_enPourcentage: {
              $round: [
                { $multiply: [{ $divide: ["$fraudesActuelles", "$totalTransactions"] }, 100] },
                2
              ]
            },
            MontantMoyenTransactionsEnMillion: { $round: ["$montantMoyen", 2] }
          }
        }
      ],
      
      groupe3: [
        { $match: { Previous_Fraud_Count: { $gt: 2 } } },
        {
          $group: {
            _id: null,
            totalTransactions: { $sum: 1 },
            fraudesActuelles: {
              $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
            },
            montantMoyen: { $avg: "$Transaction_Amount (in Million)" }  
          }
        },
        {
          $project: {
            _id: 0,
            Groupe: "Groupe 3 : Haut risque (>2 fraudes)",
            TauxFraudeActuel_enPourcentage: {
              $round: [
                { $multiply: [{ $divide: ["$fraudesActuelles", "$totalTransactions"] }, 100] },
                2
              ]
            },
            MontantMoyenTransactionsEnMillion: { $round: ["$montantMoyen", 2] }
          }
        }
      ]
    }
  },
])
Aggrégation pour segmenter les clients en trois groupes basés sur le nombre de fraudes précédentes,exécuter des pipelines 
d'agrégation en parallèle pour chaque groupe pour calculer le nombre total de transactions, le nombre de fraudes actuelles, 
le taux de fraude actuel en pourcentage et le montant moyen des transactions en million, et projet pour afficher les résultats de chaque groupe de manière claire.

5.2.3

db.transactions.aggregate([
  {
    $group: {
      _id: { $substr: ["$Transaction_Time", 0, 2] },
      total: { $sum: 1 },
      fraudes: {
        $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
      }
    }
  },
  {
    $project: {
      _id: 0,
      heure: "$_id",
      ratioFraudePourcentage: {
        $round: [
          { $multiply: [{ $divide: ["$fraudes", "$total"] }, 100] },
          2
        ]
      }
    }
  },
  {
    $sort: { ratioFraudePourcentage: -1 }
  },
  {
    $limit: 5
  }
])

Agrégation pour regrouper les transactions par heure en utilisant le substring pour extraire l'heure de la transaction,
calculer le nombre total de transactions et le nombre de fraudes pour chaque heure, projet pour calculer le ratio de fraude en pourcentage,
trier les résultats par ratio de fraude décroissant, et limiter l'affichage aux 5 heures les plus frauduleuses.

5.3.1

db.merchants.insertMany([
  {
    Merchant_ID: 97028,
    nom: "ATM Singapore Central",
    adresse: "123 Orchard Road, Singapore 238858",
    categorie: "ATM",
    date_ouverture: new Date("2019-06-15T00:00:00Z"),
  },
  {
    Merchant_ID: 42828,
    nom: "Restaurant XYZ",
    adresse: "456 Bukit Timah Road, Singapore 228845",
    categorie: "Restaurant",
    date_ouverture: new Date("2020-03-20T00:00:00Z"),
  },
  {
    Merchant_ID: 27901,
    nom: "Electronics Store",
    adresse: "789 Clementi Road, Singapore 228899",
    categorie: "Electronics",
    date_ouverture: new Date("2021-10-15T00:00:00Z"),
  },
  {
    Merchant_ID: 51759,
    nom: "Fuel Station",
    adresse: "101 Jurong East Road, Singapore 600101",
    categorie: "Fuel",
    date_ouverture: new Date("2022-07-25T00:00:00Z"),
  },
  {
    Merchant_ID: 74937,
    nom: "Grocery Mart",
    adresse: "321 Little India Road, Singapore 228811",
    categorie: "Grocery",
    date_ouverture: new Date("2023-02-12T00:00:00Z"),
  },
  {
    Merchant_ID: 62567,
    nom: "Fashion Store",
    adresse: "456 Orchard Road, Singapore 238858",
    categorie: "ATM",
    date_ouverture: new Date("2008-09-10T00:00:00Z"),
  },
  {
    Merchant_ID: 41227,
    nom: "Luxury Boutique",
    adresse: "789 Marina Bay Sands, Islamabad 018956",
    categorie: "ATM",
    date_ouverture: new Date("2018-11-05T00:00:00Z"),
  },
  {
    Merchant_ID: 76066,
    nom: "Tech Store",
    adresse: "221B Baker Street, London 238858",
    categorie: "Electronics",
    date_ouverture: new Date("2020-05-15T00:00:00Z"),
  },
  {
    Merchant_ID: 67657,
    nom: "Coffee Shop",
    adresse: "123 Main Street, New York 10001",
    categorie: "Restaurant",
    date_ouverture: new Date("2019-08-20T00:00:00Z"),
  },
  {
    Merchant_ID: 17739,
    nom: "Bookstore",
    adresse: "456 Elm Street, San Francisco 94101",
    categorie: "ATM",
    date_ouverture: new Date("2018-03-15T00:00:00Z"),
  }
]);

db.transactions.aggregate([
  {
    $match: { Fraud_Label: "Fraud" }
  },
  {
    $lookup: { //utilisation de l'opérateur $lookup pour faire une jointure entre la collection transactions et la collection merchants basée sur le champ Merchant_ID
      from: "merchants",
      localField: "Merchant_ID",
      foreignField: "Merchant_ID",
      as: "merchant_info"
    }
  },
  {
    $project: {
      _id: 0,
      Transaction_ID: 1,
      "Transaction_Amount (in Million)": 1,
      Merchant_Name: {
        $arrayElemAt: ["$merchant_info.nom", 0]
      },
      Merchant_Category: {
        $arrayElemAt: ["$merchant_info.categorie", 0]
      }
    }
  },
  {
    $sort: { "Transaction_Amount (in Million)": -1 }
  },
])
Création d'une collection merchants avec des informations sur les marchands, 
puis utilisation de l'opérateur $lookup pour faire une jointure entre la collection transactions et la collection merchants basée sur le champ Merchant_ID,
projet pour afficher le Transaction_ID, le montant de la transaction, le nom du marchand et la catégorie du marchand, et trier les résultats par montant de transaction décroissant.
5.3.2 

skip


5.4.1 



db.transactions.aggregate([
  {
    $group: {
      _id: {
        Transaction_ID: "$Transaction_ID",
        Transaction_Amount: "$Transaction_Amount (in Million)",
        Fraud_Label: "$Fraud_Label",
        Is_International: "$Is_International_Transaction",
        Is_New_Merchant: "$Is_New_Merchant",
        Unusual_Time: "$Unusual_Time_Transaction",
        Distance: "$Distance_From_Home",
        Avg_Amount: "$Avg_Transaction_Amount (in Million)",
        Failed_Count: "$Failed_Transaction_Count"
      }
    }
  },
  {
    $project: {
      _id: 0,
      Transaction_ID: "$_id.Transaction_ID",
      Fraud_Label: "$_id.Fraud_Label",
      score_suspicion: {
        $add: [
          { $cond: ["$_id.Is_International", 3, 0] },
          { $cond: ["$_id.Is_New_Merchant", 2, 0] },
          { $cond: ["$_id.Unusual_Time", 2, 0] },
          { $cond: [{ $gt: ["$_id.Distance", 100] }, 2, 0] },
          {
            $cond: [
              { $gt: ["$_id.Transaction_Amount", { $multiply: ["$_id.Avg_Amount", 2] }] },
              3,
              0
            ]
          },
          "$_id.Failed_Count"
        ]
      }
    }
  },
  {
    $sort : {
      score_suspicion : -1
    }
  },
  {
    $limit : 50
  }
])
Agrégation pour regrouper les transactions par Transaction_ID et calculer un score de suspicion basé sur plusieurs critères de risque,
projet pour afficher le Transaction_ID, le Fraud_Label et le score de suspicion, trier les résultats par score de suspicion décroissant, 
et limiter l'affichage aux 50 transactions les plus suspectes.

5.4.2 skip

6.1.1 

qkip

6.1.2
skip


6.2.1
db.transactions.createIndex({
  Customer_ID: 1,
  Fraud_Label: 1,
  Transaction_Amount: -1, 
  Transaction_Date: 1     
});

Voir screenshots pour avant / après


6.2.2 

db.transactions.createIndex(
  { Customer_ID: 1, Fraud_Label: 1 },
  { sparse: true,}
)
Le client 84394 n'a pas de fraudes mais c'est le même principe

db.transactions.find(
  { Customer_ID: 84394, Fraud_Label: "Normal" },
)
.limit(1)

Voir screenshots pour avant / après
6.3.1

db.createView( //utilisation de la commande createView pour créer une vue nommée public_transactions 
// qui filtre les transactions du dernier mois et exclut les champs sensibles tels que IP_Address, Device_ID et Customer_Home_Location
  "public_transactions",
  "transactions",
  [
    {
      $match: {
        Transaction_Date: {
          $gte: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
          $lt: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      }
    },
    {
      $project: {
        IP_Address: 0,
        Device_ID: 0,
        Customer_Home_Location: 0
      }
    }
  ]
);
Création d'une vue nommée public_transactions qui filtre les transactions du dernier mois et exclut les 
champs sensibles tels que IP_Address, Device_ID et Customer_Home_Location, afin de permettre un accès 
sécurisé aux données pour les analystes tout en protégeant la confidentialité des clients.

6.3.2 
db.createView(
  "fraud_summary_by_merchant_category",
  "transactions",
  [
    {
      $match: {
        Fraud_Label: "Fraud"
      }
    },
    {
      $group: {
        _id: "$Merchant_Category",
        total_fraud_transactions: { $sum: 1 },
        total_fraud_amount: { $sum: "$Transaction_Amount (in Million)" },
        avg_fraud_amount: { $avg: "$Transaction_Amount (in Million)" },
      }
    },
    {
      $project: {
        _id: 0,
        merchant_category: "$_id",
        total_fraud_transactions: 1,
        total_fraud_amount: { $round: ["$total_fraud_amount", 2] },
        avg_fraud_amount: { $round: ["$avg_fraud_amount", 2] },
      }
    },
    {
      $sort: {
        total_fraud_amount: -1
      }
    }
  ]
);
Création d'une vue nommée fraud_summary_by_merchant_category qui regroupe les transactions frauduleuses par catégorie de marchand,
calcule le nombre total de transactions frauduleuses, le montant total des fraudes et le montant moyen des fraudes pour chaque catégorie,
projet pour afficher la catégorie de marchand, le nombre total de transactions frauduleuses, le montant total des fraudes et le montant moyen des fraudes,
et trier les résultats par montant total des fraudes décroissant.

7.2
db.transactions.countDocuments({ //utilisation de la commande countDocuments pour compter le nombre de résultats qui correspondent à un filtre spécifique

  Fraud_Label: "Fraud",
  Transaction_Date: {
    $gte: new Date(new Date().getTime() - 24 * 60 * 60 * 1000)
  }
});
Utilisation de la commande countDocuments pour compter le nombre de transactions frauduleuses 
qui ont eu lieu au cours des dernières 24 heures en filtrant par Fraud_Label et Transaction_Date.

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud",
      Transaction_Date: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 7)
      }
    }
  },
  {
    $group: {
      _id: "$Merchant_Category",
      total_fraud_transactions: { $sum: 1 },
      total_fraud_amount: { $sum: "$Transaction_Amount (in Million)" }
    }
  },
  {
    $sort: { total_fraud_amount: -1 }
  },

  {
    $project: {
      _id: 0,
      Merchant_Category: "$_id",
      Total_Fraud_Transactions: 1,
      Total_Fraud_AmountInMillion: { $round: ["$total_fraud_amount", 2] }
    }
  },
    {
    $limit: 5
  },
]);
Agrégation pour filtrer les transactions frauduleuses qui ont eu lieu au cours de la dernière semaine, 
regrouper par catégorie de marchand pour calculer le nombre total de transactions frauduleuses et 
le montant total des fraudes en million pour chaque catégorie, trier les résultats par montant total des fraudes décroissant, projet pour afficher 
la catégorie de marchand, le nombre total de transactions frauduleuses et le montant total des fraudes en million, et limiter l'affichage aux 
5 catégories de marchands les plus touchées par la fraude.

skip 

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud",
      Transaction_Date: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 1)
      }
    }
  },
  {
    $group: {
      _id:  "$Transaction_Date" ,
      total_fraud_amount: { $sum: "$Transaction_Amount (in Million)" }
    }
  },
  {
    $project: {
      _id: 0,
      Date: "$_id",
      Total_Fraud_Amount: { $round: ["$total_fraud_amount", 2] }
    }
  }
]);
Agrégation pour filtrer les transactions frauduleuses qui ont eu lieu au cours de la dernière journée,
regrouper par date de transaction pour calculer le montant total des fraudes en million pour chaque jour, 
et projet pour afficher la date et le montant total des fraudes en million.

skip







